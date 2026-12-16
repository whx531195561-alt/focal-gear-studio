#!/bin/sh
set -eu
cd "$(dirname "$0")"
zig cc -target wasm32-freestanding -ffast-math -O3 -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export=correct -Wl,--export=sky -Wl,--export=table -Wl,--export=__heap_base -Wl,--export-memory -Wl,--strip-all sky.c -o ../lib/sky.wasm
zig cc -target wasm32-freestanding -ffast-math -O3 -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export=prepare -Wl,--export=stencil -Wl,--export=actor -Wl,--export=ground -Wl,--export=__heap_base -Wl,--export-memory -Wl,--strip-all coast.c promenade.cpp -fno-exceptions -fno-rtti -o ../lib/coast.wasm
