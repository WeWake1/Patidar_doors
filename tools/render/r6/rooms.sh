#!/usr/bin/env bash
# PROTOTYPE round 6 · the home page's five rooms: renders them (rooms.py) and encodes what the page plays.
#   tools/render/r6/rooms.sh <empty folder for the frames>          everything
#   tools/render/r6/rooms.sh <folder with the frames> encode        only the encoding
# Out: reboot/films/r6/room-{timbers,doors,ply,wpc,nfc}.mp4 and their -first/-last.webp. 640 x 1216 at 30 fps, one set
# for computers and phones. Four are 84 frames, one slow move that then rests; the rain is 90 and loops.
set -euo pipefail
cd "$(dirname "$0")/../../.."
FRAMES="$1"
OUT=reboot/films/r6
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.1/blender.exe}"
for room in timbers doors ply wpc nfc; do
  n=84
  [ "$room" = wpc ] && n=90
  if [ "${2:-}" != encode ]; then
    dir="$FRAMES/$room"
    mkdir -p "$dir"
    command -v cygpath > /dev/null && dir="$(cygpath -w "$dir")" # Blender on Windows wants its own kind of path
    "$BLENDER" -b --factory-startup --python tools/render/r6/rooms.py -- --room "$room" --count $n --out "$dir" \
      --size 640x1216 --samples 96 --quality 95
  fi
  # full range in, tagged bt709 out: the page draws the film's own colours beside the stills, and they must agree
  ffmpeg -loglevel error -y -framerate 30 -i "$FRAMES/$room/%03d.webp" \
    -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -profile:v high -preset veryslow -crf 23 \
    -g 30 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -an \
    "$OUT/room-$room.mp4"
  ffmpeg -loglevel error -y -i "$FRAMES/$room/000.webp" -c:v libwebp -quality 82 "$OUT/room-$room-first.webp"
  ffmpeg -loglevel error -y -i "$FRAMES/$room/$(printf %03d $((n - 1))).webp" -c:v libwebp -quality 86 "$OUT/room-$room-last.webp"
done
ls -la "$OUT"/room-*
