"""Small changes to whisper.cpp v1.9.6 for a browser on a phone: the memory for 16 seconds instead of 30, room for 64 words at first instead of 448
(it takes more by itself when a piece needs it), and one set of threads for every step."""
import sys
p = sys.argv[1] + "/src/whisper.cpp"
s = open(p, encoding="utf8").read()
def sub(a, b, n):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
sub("GGML_PAD(ctx->model.hparams.n_audio_ctx, 256)", "GGML_PAD(800, 256)", 2)
sub("    state->kv_self_n_dec = 1;\n", "    state->kv_self_n_dec = 1;\n    state->exp_n_audio_ctx = 800;\n", 1)
sub("    result.push_back(backend_cpu);\n", "    if (sx_pool) ggml_backend_cpu_set_threadpool(backend_cpu, sx_pool);\n    result.push_back(backend_cpu);\n", 1)
sub("static std::vector<ggml_backend_t> whisper_backend_init(", "extern ggml_threadpool * sx_pool;\nstatic std::vector<ggml_backend_t> whisper_backend_init(", 1)
sub("state->logits.reserve(ctx->vocab.n_vocab * ctx->model.hparams.n_text_ctx);", "state->logits.reserve(ctx->vocab.n_vocab * 64);", 1)
sub("                    const int n_tokens = hparams.n_text_ctx;\n                    const int n_past   = 0;", "                    const int n_tokens = 64; (void) hparams;\n                    const int n_past   = 0;", 1)
# Listening: ordinary numbers instead of half ones, which a browser has to turn into ordinary ones each time (half of all the time went there)
sub("                                wctx.itype),\n", "                                GGML_TYPE_F32),\n", 1)
sub("                            wctx.itype);\n", "                            GGML_TYPE_F32);\n", 1)
s = '#include "ggml-cpu.h"\n' + s
open(p, "w", encoding="utf8").write(s)
# the quicker loops (quick.h)
import os
q = sys.argv[1] + "/ggml/src/ggml-cpu/arch/wasm/quants.c"
s = open(q, encoding="utf8").read(); h = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "quick.h"), encoding="utf8").read()
for a, b in (("q5_0", "q8_0"), ("q5_1", "q8_1")):
    k = f"void ggml_vec_dot_{a}_{b}(int n,"; i = s.index(k); j = s.index("#if defined __wasm_simd128__\n", i) + len("#if defined __wasm_simd128__\n")
    s = s[:j] + f"    ib = nb; sumf = sx_{a}(ib, x, y); *s = sumf; return;\n" + s[j:]
sub("void ggml_vec_dot_q5_0_q8_0(int n,", h + "\nvoid ggml_vec_dot_q5_0_q8_0(int n,", 1)
open(q, "w", encoding="utf8").write(s)

# four half numbers become ordinary ones at once, exactly (0.0 and very small ones too)
q = sys.argv[1] + "/ggml/src/ggml-cpu/simd-mappings.h"
s = open(q, encoding="utf8").read(); i = s.index("inline static v128_t __wasm_f16x4_load("); j = s.index("\n}\n", i) + 3
s = s[:i] + """inline static v128_t __wasm_f16x4_load(const ggml_fp16_t * p) {
    const v128_t h = wasm_u32x4_load16x4(p), m = wasm_i32x4_shl(wasm_v128_and(h, wasm_i32x4_splat(0x7fff)), 13);
    return wasm_v128_or(wasm_f32x4_mul(m, wasm_f32x4_splat(5.192296858534828e+33f)), wasm_i32x4_shl(wasm_v128_and(h, wasm_i32x4_splat(0x8000)), 16));
}
""" + s[j:]
open(q, "w", encoding="utf8").write(s)

# An iPhone gives a thread only 512 KB of stack: ggml walks through its plan by calling itself, hundreds deep for the Bangla model ("Maximum call stack size
# exceeded", 28 Dec 2026). The same walk in the same order with a list of its own instead.
q = sys.argv[1] + "/ggml/src/ggml.c"
s = open(q, encoding="utf8").read()
i = s.index("static size_t ggml_visit_parents_graph(struct ggml_cgraph * cgraph, struct ggml_tensor * node, bool compute) {"); j = s.index("\nstatic void ggml_build_forward_impl(", i)
body = s[i:j]; tail = body[body.index("    if (node->op == GGML_OP_NONE && !(node->flags & GGML_TENSOR_FLAG_PARAM)) {"):body.rindex("    return node_hash_pos;")]
s = s[:i] + """struct sx_step { struct ggml_tensor * node; size_t pos; int i; bool compute, seen; };
static void sx_enter(struct ggml_cgraph * cgraph, struct sx_step * f, struct ggml_tensor * node, bool compute) {
    if (node->op != GGML_OP_NONE && compute) {
        node->flags |= GGML_TENSOR_FLAG_COMPUTE;
    }
    const size_t pos = ggml_hash_find(&cgraph->visited_hash_set, node);
    GGML_ASSERT(pos != GGML_HASHSET_FULL);
    f->node = node; f->pos = pos; f->i = 0; f->compute = compute; f->seen = ggml_bitset_get(cgraph->visited_hash_set.used, pos);
    if (!f->seen) {
        cgraph->visited_hash_set.keys[pos] = node;
        ggml_bitset_set(cgraph->visited_hash_set.used, pos);
        cgraph->use_counts[pos] = 0;
    }
}
static size_t ggml_visit_parents_graph(struct ggml_cgraph * cgraph, struct ggml_tensor * first, bool compute_first) {
    int room = 256, n = 1;
    struct sx_step * st = (struct sx_step *) malloc(room * sizeof(*st));
    GGML_ASSERT(st);
    sx_enter(cgraph, &st[0], first, compute_first);
    const size_t answer = st[0].pos;
    while (n > 0) {
        struct sx_step * f = &st[n - 1];
        struct ggml_tensor * node = f->node, * next = NULL;
        while (f->i < GGML_MAX_SRC && !next) {
            const int i = f->i++;
            if (f->seen) {
                if (!f->compute) { f->i = GGML_MAX_SRC; break; }
                struct ggml_tensor * src = node->src[i];
                if (src && ((src->flags & GGML_TENSOR_FLAG_COMPUTE) == 0)) { next = src; }
            } else {
                next = node->src[cgraph->order == GGML_CGRAPH_EVAL_ORDER_RIGHT_TO_LEFT ? GGML_MAX_SRC - 1 - i : i];
            }
        }
        if (next) {
            const bool compute = f->seen ? true : f->compute;
            if (n == room) { room *= 2; st = (struct sx_step *) realloc(st, room * sizeof(*st)); GGML_ASSERT(st); }
            sx_enter(cgraph, &st[n++], next, compute);
            continue;
        }
        if (!f->seen) {
""" + tail.rstrip().replace("\n    ", "\n            ").replace("    if (node->op", "            if (node->op", 1) + """
        }
        const size_t pos = f->pos;
        if (--n > 0 && !st[n - 1].seen) { cgraph->use_counts[pos]++; }
    }
    free(st);
    return answer;
}
""" + s[j:]
open(q, "w", encoding="utf8").write(s)
