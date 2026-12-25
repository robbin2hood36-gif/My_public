#!/usr/bin/env bash
# usage: BK=<path to brahmand-skill> TMPDIR=<scratch> ./build.sh   -> out/mahadev-drawing-short.mp4
set -euo pipefail
cd "$(dirname "$0")"; T=${TMPDIR:-/tmp}/mds; rm -rf "$T"; mkdir -p "$T/f" out; N=1500
for w in 0 1 2 3; do node render.js "$T/f" 30 $((w*N/4)) $(((w+1)*N/4)) & done; wait
[ "$(ls "$T/f" | wc -l)" = $N ]
python3 "$BK/video/audio_kit.py" "$PWD/cues.json" "$T/m.wav"; python3 sound.py "$T/m.wav" "$T/mix.wav"
M=$(ffmpeg -hide_banner -i "$T/mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
j(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -framerate 30 -i "$T/f/f_%05d.jpg" -i "$T/mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(j input_i):measured_TP=$(j input_tp):measured_LRA=$(j input_lra):measured_thresh=$(j input_thresh):offset=$(j target_offset),aresample=44100,afade=t=out:st=48.8:d=1.2" -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -t 50 -movflags +faststart out/mahadev-drawing-short.mp4
