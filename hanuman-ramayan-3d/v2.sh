#!/bin/bash
# ./v2.sh out.jpg W H '[shots]'  (rebuild first with: REB="hanuman valmiki" FLAGS=--draft)
. /tmp/claude-0/s/267659148811/scratchpad/env.sh; cd "$(dirname "$0")"
for w in $REB; do (python3 sculpt/build.py $w build/models2 $FLAGS 2>&1 | grep -iE "error|trace|line|done") & done; wait
node snap.cjs src/view2.js "$1" $2 $3 "$4" 2>&1 | grep -v stall
