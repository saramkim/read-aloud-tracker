// Fused causal TDNN, batch 1. Every vector is laid out across output channels.
// Build with build.mjs. Inputs and outputs are float32, packed weights are read-only.
typedef float quad __attribute__((vector_size(16)));
enum { WIDTH=192, IN=96, OUT=384, MAX_TAPS=3, DEPTH=8, HISTORY=17 };
enum { MATRIX=(3*IN+(DEPTH*2-1)*WIDTH+DEPTH)*WIDTH+(WIDTH+1)*OUT };

static float weights[MATRIX] __attribute__((aligned(16)));
static float signal[IN], logits[OUT];
static float history[DEPTH+1][HISTORY][WIDTH] __attribute__((aligned(16)));
static const unsigned char lags[DEPTH][MAX_TAPS] = {
  {0,1,2}, {0,1,4}, {0,3,0}, {0,5,0}, {0,9,0}, {0,1,0}, {0,12,0}, {0,16,0}
};
static int slot;
float *parameters(void) { return weights; }
float *input(void) { return signal; }
float *output(void) { return logits; }
int bytes(void) { return sizeof(weights); }
int channels(void) { return OUT; }
void reset(void) {
  __builtin_memset(history,0,sizeof(history));
  slot=0;
}

enum { BLOCK=32 };
// Partition the output dimension without changing the order of summation.
// Pack each stream of weights into cache-line order.
_Static_assert(WIDTH%BLOCK==0 && OUT%BLOCK==0 && BLOCK%4==0,"invalid tile");
int block(void) {
  return BLOCK;
}
static inline void dot(const float *x, const quad *w, int n, quad *y, int width) {
  for (int p=0;p<width;p+=BLOCK/4) {
    quad acc[BLOCK/4];
    __builtin_memcpy(acc,y+p,sizeof(acc));
    const quad *row=w+p*n;
    const int step=BLOCK/4;
    for (int c=0;c<n;++c) {
      const float v=x[c];
      #pragma clang loop unroll(full)
      for (int j=0;j<BLOCK/4;++j) acc[j]+=v*row[c*step+j];
    }
    __builtin_memcpy(y+p,acc,sizeof(acc));
  }
}
void predict(void) {
  float *x=history[0][slot];
  __builtin_memcpy(x, signal, sizeof(signal));
  const quad *w=(quad*)weights;
  for (int layer=0; layer<DEPTH; ++layer) {
    const int dim=layer==0 ? IN : WIDTH;
    const int taps=layer<2 ? 3 : 2;
    float *y=history[layer+1][slot];
    __builtin_memcpy(y,w+taps*dim*(WIDTH/4),WIDTH*sizeof(float));
    for (int p=0; p<taps; ++p) {
      const int old=(slot+HISTORY-lags[layer][p])%HISTORY;
      dot(history[layer][old],w,dim,(quad*)y,WIDTH/4);
      w+=dim*(WIDTH/4);
    }
    w+=WIDTH/4;
    for (int j=0; j<WIDTH; ++j) {
      const float v=y[j]+(layer==0 ? 0.f : .65f*x[j]);
      y[j]=v<0.f ? v*.1f : v;
    }
    x=y;
  }
  __builtin_memcpy(logits,w+WIDTH*(OUT/4),sizeof(logits));
  dot(x,w,WIDTH,(quad*)logits,OUT/4);
  slot=(slot+1)%HISTORY;
}
