#!/bin/bash
# Makes the people again: maak.sh deel | alles. Works in /tmp/mh, writes to www/kantoor. Needs python3 with numpy scipy opencv-python-headless trimesh embreex rtree pillow, and node.
set -e; hier="$(cd "$(dirname "$0")" && pwd)"; W=/tmp/mh; mkdir -p $W/w $W/m $W/uit $W/ara
if [ ! -d $W/ara/package/assets ]; then (cd $W/ara && npm pack ara3d-data@1.4.0 --silent && tar -xzf ara3d-data-1.4.0.tgz); fi
cp "$hier"/*.py "$hier"/*.npz "$hier"/*-tegel.jpg $W/w/; cp "$hier"/simpel.mjs $W/m/; [ -d $W/m/node_modules/meshoptimizer ] || (cd $W/m && npm init -y >/dev/null && npm i meshoptimizer@1.3.0 --silent)
cd $W/w; if [ "$1" = alles ] || [ ! -f kaart.pkl ]; then python3 eenheden.py | tail -1; python3 kaart.py; python3 atlas.py | tail -1; fi
python3 inpak.py alles; cp $W/uit/mens*.bin $W/uit/mens*.jpg "$hier"/../../www/kantoor/
