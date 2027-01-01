#!/bin/bash
# ./sheet.sh out.jpg W H t1 t2 ...   -> stills of the film at those times
O=$1; W=$2; H=$3; shift 3; J=$(for t in "$@"; do printf '{"t":%s},' $t; done); cd "$(dirname "$0")"; NODE_PATH=$(npm root -g) node snap.cjs src/film.js "$O" $W $H "[${J%,}]" 2>&1 | grep -v "GPU stall"
