#!/usr/bin/env bash
# Build a standalone, downloadable zip of the bramhand-katha-video skill:
# SKILL.md + references + sheets, plus the engine/tools/template/reference film bundled under brahmand-skill/.
# usage: bash brahmand-skill/package_skill.sh  ->  dist/bramhand-katha-video.zip
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd); OUT=$ROOT/dist; TMP=$(mktemp -d)
S=$TMP/bramhand-katha-video; mkdir -p "$S/brahmand-skill/video/out"
cp -r "$ROOT/.claude/skills/bramhand-katha-video/." "$S/"
cd "$ROOT/brahmand-skill"
cp lib.js lib.css kit.js profile.js sheet*.html README.md sync_skill_sheets.py "$S/brahmand-skill/"
cp video/engine.js video/render.js video/build.sh video/audio_kit.py video/story-template.html video/story-template.cues.json \
   video/samudra-manthan-v3.html video/samudra-manthan-v3.cues.json "$S/brahmand-skill/video/"
cp video/out/samudra-manthan-v3-30s.mp4 "$S/brahmand-skill/video/out/"
python3 - "$S/SKILL.md" <<'PY'
import sys;p=sys.argv[1];s=open(p).read()
s=s.replace("Everything lives in `brahmand-skill/` at the repo root:",
 "Everything lives in `brahmand-skill/`: at the repo root when working in the channel repo, otherwise in the copy bundled inside this skill folder (standalone install; same layout). Needs node + Playwright (Chromium), python3 + numpy + Pillow, and ffmpeg.")
open(p,'w').write(s)
PY
mkdir -p "$OUT"; rm -f "$OUT/bramhand-katha-video.zip"
(cd "$TMP" && zip -qr -9 "$OUT/bramhand-katha-video.zip" bramhand-katha-video)
rm -rf "$TMP"; ls -la "$OUT/bramhand-katha-video.zip"
