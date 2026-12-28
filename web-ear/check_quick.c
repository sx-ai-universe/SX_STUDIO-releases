// Do quick.h and ggml's own loops give the same? (build.sh, run by Node)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <wasm_simd128.h>
#include <emscripten.h>
#include "ggml-quants.h"
#include "ggml-cpu.h"
#define GGML_CPU_FP16_TO_FP32 ggml_fp16_to_fp32
#include "quick.h"
void ggml_vec_dot_q5_0_q8_0(int, float *, size_t, const void *, size_t, const void *, size_t, int);
void ggml_vec_dot_q5_0_q8_0_generic(int, float *, size_t, const void *, size_t, const void *, size_t, int);
void ggml_vec_dot_q5_1_q8_1_generic(int, float *, size_t, const void *, size_t, const void *, size_t, int);
int main(void) {
    enum { N = 1024, B = N / 32 }; static float a[N], b[N]; static block_q5_0 x0[B]; static block_q5_1 x1[B]; static block_q8_0 y0[B]; static block_q8_1 y1[B]; double worst = 0;
    ggml_cpu_init();
    for (int t = 0; t < 2000; t++) {
        for (int i = 0; i < N; i++) { a[i] = (rand() % 2001 - 1000) / 500.f; b[i] = (rand() % 2001 - 1000) / 300.f; if (t % 5 == 0 && i % 7 == 0) b[i] = -9; }
        quantize_row_q5_0_ref(a, x0, N); quantize_row_q5_1_ref(a, x1, N); quantize_row_q8_0_ref(b, y0, N); quantize_row_q8_1_ref(b, y1, N);
        float g, w; ggml_vec_dot_q5_0_q8_0_generic(N, &g, 0, x0, 0, y0, 0, 1); w = sx_q5_0(B, x0, y0); worst = fmax(worst, fabs(g - w));
        ggml_vec_dot_q5_1_q8_1_generic(N, &g, 0, x1, 0, y1, 0, 1); w = sx_q5_1(B, x1, y1); worst = fmax(worst, fabs(g - w));
    }
    volatile float k = 0; double t0 = emscripten_get_now(); for (int i = 0; i < 2000000; i++) { y0[i % B].qs[3] ^= 1; k += sx_q5_0(B, x0, y0); }
    double t1 = emscripten_get_now(); for (int i = 0; i < 1000000; i++) { y0[i % B].qs[3] ^= 1; float g; ggml_vec_dot_q5_0_q8_0(N, &g, 0, x0, 0, y0, 0, 1); k += g; } double t2 = emscripten_get_now();
    printf("largest difference %g, q5_0: %.1f billion products a second, through ggml %.1f\n", worst, 2e6 * N / (t1 - t0) / 1e6, 1e6 * N / (t2 - t1) / 1e6); return worst < 0.01 ? 0 : 1;
}
