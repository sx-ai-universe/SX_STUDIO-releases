#!/bin/bash
# Makes ear.js and ear.wasm (the speech engine for browsers) on Linux with Emscripten; result in web-ear/out.
set -e
cd "$(dirname "$0")"
[ -d emsdk ] || git clone -q --depth 1 https://github.com/emscripten-core/emsdk
emsdk/emsdk install 4.0.10 >/dev/null; emsdk/emsdk activate 4.0.10 >/dev/null; . emsdk/emsdk_env.sh >/dev/null 2>&1
rm -rf whisper.cpp; git clone -q --depth 1 --branch v1.9.6 https://github.com/ggml-org/whisper.cpp
[ "$(git -C whisper.cpp rev-parse HEAD)" = 96ec4d9823e9d0211944172da35f9f29134af990 ]
python3 patch.py whisper.cpp
emcmake cmake -B build -DCMAKE_BUILD_TYPE=Release . >/dev/null; cmake --build build -j"$(nproc)" --target ear 2>&1 | grep -E "error|warning: undefined|Built target ear" || true
G=whisper.cpp/ggml; emcc -O3 -msimd128 -pthread -fwasm-exceptions -DNDEBUG -I$G/include -I$G/src -I$G/src/ggml-cpu -I. check_quick.c $(find build -name "libggml*.a") -o check.js -sALLOW_MEMORY_GROWTH=1 -sPTHREAD_POOL_SIZE=0 -sEXIT_RUNTIME=1; node check.js
mkdir -p out; F=$(find build -name "ear.js" -o -name "ear.wasm" -o -name "ear.worker*"); cp $F out/; ls -la out; [ -s out/ear.wasm ]
