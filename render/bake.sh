#!/bin/sh
# Optional offline generation of the underwater and aurora layers. Does not touch published files.
set -eu
source_dir=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d)
echo "Rendering to $dir"
cd "$dir"
mkdir frames
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-4}
for shader in medusa seascape peaks; do
  g++ -std=c++17 -O3 -ffast-math -march=native -fopenmp "$source_dir/$shader.cpp" -o "$shader"
done
./medusa 1440 1968 120 0 0
./medusa 832 1140 120 0 1
for color in gold moon; do
  ffmpeg -hide_banner -loglevel error -framerate 30 -i "frames/$color%03d.ppm" \
    -vf 'scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p' -an \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 \
    -profile:v high -level 5 -crf 21 -preset slow -threads 6 -pix_fmt yuv420p \
    -g 120 -movflags +faststart "$color.mp4"
done
convert frames/gold000.ppm -quality 95 nettle.webp
convert frames/moon000.ppm -quality 95 blue.webp
./seascape
convert sea.ppm -quality 94 sea.webp
./peaks
cp elev.bin rim.bin
python3 "$source_dir/light.py"
echo "Finished in $dir"
