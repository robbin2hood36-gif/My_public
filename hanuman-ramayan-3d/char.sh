#!/bin/bash
# full character build: skin+hair, cloth simulation, ornaments.  FLAGS=--draft ./char.sh hanuman valmiki   (CL=0 keeps the last cloth simulation)
. /tmp/claude-0/s/267659148811/scratchpad/env.sh; cd "$(dirname "$0")"; E="error|trace|line |assert"
for w in "$@"; do (python3 sculpt/build.py $w build/models2 $FLAGS 2>&1 | grep -iE "$E|done"; [ "$CL" = 0 ] || python3 sculpt/cloth.py $w build/models2 2>&1 | grep -iE "$E|saved"; python3 sculpt/costume.py $w build/models2 2>&1 | grep -iE "$E|costume") & done; wait
