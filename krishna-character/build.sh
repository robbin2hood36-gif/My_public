#!/usr/bin/env bash
# BK=<brahmand-skill folder> TMPDIR=<scratch> ./build.sh  -> out/krishna-animation-test.mp4
set -euo pipefail
cd "$(dirname "$0")"; T=${TMPDIR:-/tmp}/kris; rm -rf "$T"; mkdir -p "$T/f" out; N=480
for w in 0 1 2 3; do node render.js "$T/f" 30 $((w*N/4)) $(((w+1)*N/4)) & done; wait
[ "$(ls "$T/f" | wc -l)" = $N ]
python3 "$BK/video/audio_kit.py" "$PWD/cues.json" "$T/m.wav"
ffmpeg -y -v error -framerate 30 -i "$T/f/f_%05d.jpg" -i "$T/m.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100,afade=t=out:st=15.2:d=0.8" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -t 16 -movflags +faststart out/krishna-animation-test.mp4
