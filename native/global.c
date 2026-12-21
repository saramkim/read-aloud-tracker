// A factored causal text filter. No host calls or audio storage. The cost of
// projecting queries depends only on the phone alphabet, not the script.
typedef unsigned char byte;
typedef unsigned int u32;
typedef float vec __attribute__((vector_size(16)));
#include <wasm_simd128.h>

static vec contribution[7][50];
#define HALF (48 * 128)
static float transition[2][2 * HALF + 1];
extern byte __heap_base;

void *heap(void) { return &__heap_base; }
void *scores(void) { return contribution; }
void *table(void) { return transition; }

// exp(power * 7*tanh(x/7)), tabulated by the host at spacing 1/128.
// Saturating x beyond +/-48 changes the bounded potential by < 0.000016.
static inline vec lookup(vec x) {
    v128_t v = wasm_f32x4_add(wasm_f32x4_mul((v128_t)x,wasm_f32x4_splat(128)),
                              wasm_f32x4_splat(HALF));
    v = wasm_f32x4_pmax(wasm_f32x4_splat(0), v);
    v = wasm_f32x4_pmin(wasm_f32x4_splat(2*HALF-1), v);
    const v128_t code = wasm_i32x4_trunc_sat_f32x4(v);
    const vec f = (vec)wasm_f32x4_sub(v,wasm_f32x4_convert_i32x4(code));
    u32 a=wasm_u32x4_extract_lane(code,0);
    u32 b=wasm_u32x4_extract_lane(code,1);
    u32 c=wasm_u32x4_extract_lane(code,2);
    const float *t=transition[0], *u=transition[1];
    // Two adjacent floats per interpolation. The fourth SIMD lane
    // duplicates the third and never enters the probability recurrence.
    v128_t ab = wasm_v128_load64_zero(t+a);
    ab = wasm_v128_load64_lane(t+b,ab,1);
    v128_t cc = wasm_v128_load64_splat(u+c);
    vec left=(vec)wasm_i32x4_shuffle(ab,cc,0,2,4,6);
    vec right=(vec)wasm_i32x4_shuffle(ab,cc,1,3,5,7);
    return left+f*(right-left);
}

// All offsets are into disjoint, host-allocated arrays. The text is padded
// with three symbols on the left and two on the right. A word's posterior
// includes every phone between its two boundaries.
int advance(u32 n, const u32 *restrict first, const byte *restrict phones,
            const byte *restrict flag, const double *restrict prev, double *restrict alpha,
            double *restrict mass, double *restrict gap, double *restrict exit_mass,
            double *restrict out, double leak, double silence, int initial) {
    double total=0, free=0, peak=0;
    double probe=0, paired=0, innovation=0, running=0;
    double one=0, two=0, three=0;
    u32 top=0;
    for (u32 w=0; w<n; w++) {
        double sum=0;
        for (u32 i=first[w]; i<first[w+1]; i++) {
            vec x = (contribution[0][phones[i]] + contribution[1][phones[i+1]])
                  + (contribution[2][phones[i+2]] + contribution[3][phones[i+3]])
                  + (contribution[4][phones[i+4]] + contribution[5][phones[i+5]])
                  + contribution[6][flag[i]];
            const vec rates = lookup(x);
            const double stay = rates[0], move = .32*rates[1], start = rates[2];
            double current = prev[i];
            const double motion = stay*current + move*(one+.04*two+.003*three);
            const double next = motion + leak*start;
            probe+=start;
            paired+=start*motion;
            running+=motion;
            innovation+=start*start;
            three=two;
            two=one;
            one=current;
            free+=stay+move;
            alpha[i]=next;
            sum+=next;
        }
        total+=sum;
        mass[w]=sum;
        if (sum>peak) { peak=sum; top=w; }
    }
    const double inv=1/total;
    double boundary=0;
    for (u32 w=0; w<n; w++) {
        mass[w]*=inv;
        gap[w]=alpha[first[w]]*inv*silence;
        double end=alpha[first[w+1]-1]*inv;
        double jump=end/((initial?0.f:(float)prev[first[w+1]-1])+end+.0001);
        const double p=end*(1-jump)*.42;
        boundary+=p;
        exit_mass[w]=p;
    }
    for (u32 i=0; i<first[n]; i++) alpha[i]*=inv;
    out[0]=total;
    out[1]=free;
    out[2]=boundary;
    // Compare continuity and unconstrained location using the same audio
    // and script. Their independent draws agree at chance with probability
    // 1/N. Neither is handed the other one's current location.
    out[3]=paired*first[n]/(probe*running+1.e-30);
    out[4]=probe*leak*inv;
    out[5]=innovation*first[n]/(probe*probe+1.e-30);
    out[6]=running*first[n]/free;
    return top;
}
