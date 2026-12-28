// Between src/ear.worker.ts and whisper.cpp in a browser (iPhone): the same work as android/app/src/main/cpp/hear.cpp.
// Every job runs on a thread of its own; the worker asks ear_state() how it is. Files are read piece by piece through Module.sxRead, never twice in memory.
#include <emscripten.h>
#include <emscripten/eventloop.h>
#include <atomic>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <string>
#include <thread>
#include <vector>
#include "ggml-cpu.h"
#include "whisper.h"

static std::atomic<bool> halt{false};
static std::atomic<int> state{0};          // 0 nothing or done, 1 working, 2 went wrong
static std::string out;                    // the answer of the last job
static whisper_context *ctx = nullptr;
static whisper_vad_context *vad = nullptr;
ggml_threadpool *sx_pool = nullptr;        // (used by the patched whisper.cpp: the same threads for every step, a browser starts threads slowly)

static bool loud = false;
static void line(ggml_log_level l, const char *t, void *) { if (loud || l == GGML_LOG_LEVEL_ERROR) emscripten_log(EM_LOG_ERROR, "%s", t); }
/** Where it is in the file, and a piece read ahead: the word list alone is asked for in 100,000 crumbs. */
struct File { double at = 0; std::vector<char> ahead; size_t used = 0; };
static size_t fetch(File *f, void *to, size_t n) { const int k = MAIN_THREAD_EM_ASM_INT({ return Module.sxRead($0, $1, $2); }, to, f->at, (int) n); f->at += k; return (size_t) k; }
static whisper_model_loader reader(File &f) {
    whisper_model_loader l; l.context = &f;
    l.read = [](void *c, void *to, size_t n) -> size_t {
        auto *f = (File *) c; char *o = (char *) to; size_t got = 0; if (halt) return 0;
        while (got < n) {
            const size_t left = f->ahead.size() - f->used;
            if (left) { const size_t k = std::min(left, n - got); memcpy(o + got, f->ahead.data() + f->used, k); f->used += k; got += k; continue; }
            if (n - got >= 262144) { const size_t k = fetch(f, o + got, n - got); if (!k) break; got += k; continue; }
            f->ahead.resize(262144); f->used = 0; const size_t k = fetch(f, f->ahead.data(), f->ahead.size()); f->ahead.resize(k); if (!k) break;
        }
        return got; };
    l.eof = [](void *c) { auto *f = (File *) c; return f->used >= f->ahead.size() && MAIN_THREAD_EM_ASM_INT({ return $0 >= Module.sxSize ? 1 : 0; }, f->at) != 0; };
    l.close = [](void *) {};
    return l;
}
template <class F> static int go(F what) {
    if (state == 1) return 0;
    halt = false; out.clear(); state = 1;
    std::thread([what] { bool ok = false; try { ok = what(); } catch (...) { } state = ok ? 0 : 2; }).detach();
    return 1;
}

extern "C" {
// (without the first line everything ends after the first answer to a thread, and the threads wait for ever)
EMSCRIPTEN_KEEPALIVE void ear_start(int threads) { static bool on = false; if (!on) { on = true; emscripten_runtime_keepalive_push(); } whisper_log_set(line, nullptr); ggml_log_set(line, nullptr); if (!sx_pool) { auto p = ggml_threadpool_params_default(threads); sx_pool = ggml_threadpool_new(&p); } }
EMSCRIPTEN_KEEPALIVE void ear_loud() { loud = true; }          // (for looking for faults: everything the engine says)
EMSCRIPTEN_KEEPALIVE void ear_halt() { halt = true; }
EMSCRIPTEN_KEEPALIVE int ear_state() { return state; }
EMSCRIPTEN_KEEPALIVE const char *ear_answer() { return out.c_str(); }

/** Opens the voice detector (Module.sxRead gives its file). */
EMSCRIPTEN_KEEPALIVE int ear_ears() { return go([] {
    auto p = whisper_vad_default_context_params(); p.n_threads = 1; p.use_gpu = false; File f; auto l = reader(f);
    vad = whisper_vad_init_with_params(&l, p); if (vad) whisper_vad_reset_state(vad); return vad != nullptr; }); }
/** Numbers with commas, one for every 512 samples. The sound belongs to the engine from here on. */
EMSCRIPTEN_KEEPALIVE int ear_talk(float *pcm, int n) { return go([pcm, n] {
    const bool ok = whisper_vad_detect_speech_no_reset(vad, pcm, n); free(pcm); if (!ok) return false;
    const float *p = whisper_vad_probs(vad); char b[16]; for (int i = 0, k = whisper_vad_n_probs(vad); i < k; i++) { snprintf(b, sizeof b, i ? ",%.3f" : "%.3f", p[i]); out += b; }
    return true; }); }
EMSCRIPTEN_KEEPALIVE void ear_ears_shut() { if (vad) whisper_vad_free(vad); vad = nullptr; }

EMSCRIPTEN_KEEPALIVE int ear_open(int medium) { return go([medium] {
    if (ctx) { whisper_free(ctx); ctx = nullptr; }
    auto p = whisper_context_default_params(); p.use_gpu = false; p.flash_attn = false;      // the moment of a word (DTW) needs the attention itself
    p.dtw_token_timestamps = true; p.dtw_aheads_preset = medium == 1 ? WHISPER_AHEADS_MEDIUM : medium == 0 ? WHISPER_AHEADS_SMALL_EN : WHISPER_AHEADS_TINY_EN;
    File f; auto l = reader(f); ctx = whisper_init_with_params(&l, p); return ctx != nullptr; }); }
/** One line for each word: 1/100 seconds, a tab, the word (UTF-8). */
EMSCRIPTEN_KEEPALIVE int ear_words(float *pcm, int n, int bangla, int threads) { return go([=] {
    auto p = whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    p.n_threads = threads; p.language = bangla ? "bn" : "en"; p.audio_ctx = 800;   // 16 s: a piece is never longer
    p.no_context = true; p.no_timestamps = true; p.print_progress = p.print_realtime = p.print_timestamps = p.print_special = false;
    p.greedy.best_of = 1; p.token_timestamps = false;
    p.abort_callback = [](void *) { return halt.load(); };
    const bool ok = whisper_full(ctx, p, pcm, n) == 0; free(pcm); if (!ok || halt) return false;
    const whisper_token end = whisper_token_eot(ctx);
    for (int s = 0; s < whisper_full_n_segments(ctx); s++) for (int t = 0; t < whisper_full_n_tokens(ctx, s); t++) {
        const auto d = whisper_full_get_token_data(ctx, s, t); if (d.id >= end) continue;
        const char *w = whisper_full_get_token_text(ctx, s, t);
        if (w[0] == ' ' || out.empty()) { if (!out.empty()) out += '\n'; out += std::to_string(d.t_dtw) + '\t'; if (w[0] == ' ') w++; }
        for (; *w; w++) out += (*w == '\n' || *w == '\t') ? ' ' : *w;
    }
    return true; }); }
}
