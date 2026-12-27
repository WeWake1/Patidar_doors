#!/usr/bin/env bash
# PROTOTYPE round 6 · renders and encodes the home page's second film, how a door gets made (making.py), for phones and
# computers. Frames go to the scratch folder given; the films and their first and last pictures to reboot/films/r6/.
#   tools/render/r6/making.sh <scratch dir> phone|desk [render|encode]
# It picks up where it stopped: frames already in <scratch dir>/making-<shot> are kept, so empty that folder after a change
# to making.py. One render at a time: three at once, and a browser with 3D pages, hung the graphics card (26 Dec 2026).
set -euo pipefail
cd "$(dirname "$0")/../../.."
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.1/blender.exe}"
S="$1/making-$2"
SHOT="$2"
SIZE=$([ "$SHOT" = phone ] && echo 900x1200 || echo 1600x900)
mkdir -p "$S" reboot/films/r6
HAVE=$(ls "$S" | grep -cE '^[0-9]{3}\.webp$' || true)
if [ "${3:-render}" = render ] && [ "$HAVE" -lt 360 ]; then
  "$B" -b --factory-startup --python tools/render/r6/making.py -- --out "$(cygpath -w "$S" 2>/dev/null || echo "$S")" \
    --size "$SIZE" --shot "$SHOT" --samples 64 --quality 95 --frames "$HAVE-359"
fi
O="reboot/films/r6/making-$SHOT"
ffmpeg -loglevel error -y -framerate 30 -i "$S/%03d.webp" \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -profile:v high -preset veryslow -crf 23 \
  -g 15 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -an "$O.mp4"
# its first and last pictures are cut out of the film itself, so that no colour shifts when the film takes over from them
for w in first:0 last:359; do
  ffmpeg -loglevel error -y -i "$O.mp4" -vf "select=eq(n\,${w#*:}),scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=bgra" \
    -frames:v 1 -c:v libwebp -quality 88 "$O-${w%:*}.webp"
done
ls -la "$O"*
