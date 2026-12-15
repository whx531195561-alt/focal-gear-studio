#!/bin/sh
set -eu
cd "$(dirname "$0")"
zig cc -target wasm32-freestanding -ffast-math -O3 -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export=correct -Wl,--export=sky -Wl,--export=table -Wl,--export=__heap_base -Wl,--export-memory -Wl,--strip-all sky.c -o ../lib/sky.wasm
