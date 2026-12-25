#!/usr/bin/env bash
# BK=<brahmand-skill folder> TMPDIR=<scratch> ./build.sh [vraj|yuddh]
# vraj -> out/krishna-yamuna-film.mp4 (default)   yuddh -> out/krishna-film.mp4
set -euo pipefail
cd "$(dirname "$0")"; F=${1:-vraj}; T=${TMPDIR:-/tmp}/kris-$F; rm -rf "$T"; mkdir -p "$T/f" out; N=720
if [ "$F" = vraj ]; then C=cues-vraj.json O=krishna-yamuna-film; else C=cues.json O=krishna-film; fi
for w in 0 1 2 3; do FILM=$F node render.js "$T/f" 30 $((w*N/4)) $(((w+1)*N/4)) & done; wait
[ "$(ls "$T/f" | wc -l)" = $N ]
python3 "$BK/video/audio_kit.py" "$PWD/$C" "$T/m.wav"
ffmpeg -y -v error -framerate 30 -i "$T/f/f_%05d.jpg" -i "$T/m.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=9,aresample=44100,afade=t=out:st=23.2:d=0.8" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -t 24 -movflags +faststart "out/$O.mp4"
