cmake_minimum_required(VERSION 3.16)
project(ear LANGUAGES C CXX)
set(CMAKE_SYSTEM_PROCESSOR wasm32)       # Emscripten says "x86", and ggml then leaves its own fast code for browsers out
set(CMAKE_CXX_STANDARD 17)
set(WHISPER_BUILD_EXAMPLES OFF) 
set(WHISPER_BUILD_TESTS OFF)
set(WHISPER_BUILD_SERVER OFF)
set(BUILD_SHARED_LIBS OFF)
set(GGML_OPENMP OFF)
set(CMAKE_C_FLAGS "${CMAKE_C_FLAGS} -pthread -msimd128")
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -pthread -msimd128 -fwasm-exceptions")
add_compile_definitions(GGML_SCHED_MAX_SPLIT_INPUTS=2)   # (room for several graphics cards: 300 MB that a phone never uses)
add_subdirectory(whisper.cpp)
add_executable(ear hear.cpp)
target_link_libraries(ear PRIVATE whisper)
target_link_options(ear PRIVATE -pthread -fwasm-exceptions -O3 -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=67108864
  -sMAXIMUM_MEMORY=2147483648 -sMEMORY_GROWTH_GEOMETRIC_STEP=0 -sSTACK_SIZE=5242880 -sDEFAULT_PTHREAD_STACK_SIZE=2097152 -sPTHREAD_POOL_SIZE=8 -sFILESYSTEM=0
  -sEXPORTED_FUNCTIONS=_malloc,_free -sEXPORTED_RUNTIME_METHODS=UTF8ToString,HEAPU8,HEAPF32 -sINCOMING_MODULE_JS_API=wasmMemory,sxRead,sxSize,locateFile,printErr,print,mainScriptUrlOrBlob)
