#!/bin/bash
set -e
cd /home/claude/tvid
for i in 0 1 2 3 4 5 6 7; do
  A=$((i*300)); B=$(((i+1)*300)); [ $B -gt 2130 ] && B=2130
  [ -f out4/seg$i.mp4 ] || DSF=1 PAGE=v4.html node render.js seg $A $B out4/seg$i.mp4
done
echo ALLDONE
