// Packed recurrent and projection layers. One weight vector fans into
// several outputs held in registers. No heap allocator, state, or host calls.
typedef float vec __attribute__((vector_size(16)));
extern unsigned char __heap_base;
void *heap(void) { return &__heap_base; }
enum { TILE=32 };
int tile(void) { return TILE; }
// Specialize the last block as well. In particular, a 24-wide head
// needs only one loop. Output padding is at most seven floats.
static inline __attribute__((always_inline)) void block(int stripe,int width,
        const float *restrict x,const vec *restrict w,vec *restrict y){
    vec values[TILE/4];
    __builtin_memcpy(values,w,stripe*sizeof(vec));
    w+=stripe;
    for (int i=0;i<width;++i){
        #pragma clang loop unroll(full)
        for (int j=0;j<stripe;++j) values[j]+=x[i]*w[j];
        w+=stripe;
    }
    __builtin_memcpy(y,values,stripe*sizeof(vec));
}
void apply(int rows,int width,const float *restrict x,const vec *restrict w,vec *restrict y){
    while(rows>=TILE){
        block(TILE/4,width,x,w,y);
        rows-=TILE;
        w+=TILE/4*(width+1);
        y+=TILE/4;
    }
    switch(rows){
        case 24: block(6,width,x,w,y);break;
        case 16: block(4,width,x,w,y);break;
        case 8: block(2,width,x,w,y);break;
    }
}
