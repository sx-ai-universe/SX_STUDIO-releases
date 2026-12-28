// The two loops that do nearly all the work of the speech models (q5_0: Bangla, q5_1: English), quicker in a browser than ggml's own: the fifth bits are spread
// without going through memory, and the products are added up in 16 bits (they fit: 4 x 31 x 128 < 32768). Same whole numbers as ggml's; put into arch/wasm/quants.c by patch.py.
#define SX_LOAD(x0) \
    const v128_t q = wasm_v128_load(x0->qs), bits = wasm_u8x16_const(1,2,4,8,16,32,64,128,1,2,4,8,16,32,64,128), s4 = wasm_v128_load32_zero(x0->qh); \
    const v128_t bl = wasm_i8x16_eq(wasm_v128_and(wasm_i8x16_swizzle(s4, wasm_u8x16_const(0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1)), bits), bits); \
    const v128_t bh = wasm_i8x16_eq(wasm_v128_and(wasm_i8x16_swizzle(s4, wasm_u8x16_const(2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3)), bits), bits); \
    const v128_t lo = wasm_v128_and(q, wasm_i8x16_splat(0x0F)), hi = wasm_u8x16_shr(q, 4);
static inline v128_t sx_dot(v128_t a, v128_t b, const int8_t * y) {
    const v128_t c = wasm_v128_load(y), d = wasm_v128_load(y + 16);
    return wasm_i32x4_extadd_pairwise_i16x8(wasm_i16x8_add(wasm_i16x8_add(wasm_i16x8_extmul_low_i8x16(a, c), wasm_i16x8_extmul_high_i8x16(a, c)),
                                                          wasm_i16x8_add(wasm_i16x8_extmul_low_i8x16(b, d), wasm_i16x8_extmul_high_i8x16(b, d))));
}
static inline float sx_sum(v128_t v) { return wasm_f32x4_extract_lane(v, 0) + wasm_f32x4_extract_lane(v, 1) + wasm_f32x4_extract_lane(v, 2) + wasm_f32x4_extract_lane(v, 3); }
static float sx_q5_0(int nb, const block_q5_0 * x, const block_q8_0 * y) {
    v128_t sum = wasm_f32x4_splat(0.0f); const v128_t up = wasm_i8x16_splat((int8_t) 0xF0);
    for (int i = 0; i < nb; ++i) {
        const block_q5_0 * x0 = &x[i]; SX_LOAD(x0)
        const v128_t p = sx_dot(wasm_v128_or(lo, wasm_v128_andnot(up, bl)), wasm_v128_or(hi, wasm_v128_andnot(up, bh)), y[i].qs);      // minus 16 where the fifth bit is 0
        sum = wasm_f32x4_add(sum, wasm_f32x4_mul(wasm_f32x4_convert_i32x4(p), wasm_f32x4_splat(GGML_CPU_FP16_TO_FP32(x0->d) * GGML_CPU_FP16_TO_FP32(y[i].d))));
    }
    return sx_sum(sum);
}
static float sx_q5_1(int nb, const block_q5_1 * x, const block_q8_1 * y) {
    v128_t sum = wasm_f32x4_splat(0.0f); const v128_t up = wasm_i8x16_splat(0x10); float m = 0.0f;
    for (int i = 0; i < nb; ++i) {
        const block_q5_1 * x0 = &x[i]; SX_LOAD(x0)
        const v128_t p = sx_dot(wasm_v128_or(lo, wasm_v128_and(up, bl)), wasm_v128_or(hi, wasm_v128_and(up, bh)), y[i].qs);
        m += GGML_CPU_FP16_TO_FP32(x0->m) * GGML_CPU_FP16_TO_FP32(y[i].s);
        sum = wasm_f32x4_add(sum, wasm_f32x4_mul(wasm_f32x4_convert_i32x4(p), wasm_f32x4_splat(GGML_CPU_FP16_TO_FP32(x0->d) * GGML_CPU_FP16_TO_FP32(y[i].d))));
    }
    return sx_sum(sum) + m;
}
