#!/usr/bin/env bash
# PROTOTYPE round 6 · the home page's five doorways: one looping film, five tall views side by side, in the page's
# order (timbers, doors, ply, wpc, nfc). One file, so a phone decodes one video, not five.
#   bash tools/render/r6/doorways.sh <folder of the garden's frames, 000.jpg on, 1024x1600, 24 fps>
# The log and the ply are the pages' own phone frames, WPC and NFC their phone films; the garden is the doors page's
# live row, filmed through its canvas. Every view runs 6.5 s; its last half second fades into its first, so the 6 s
# that come out loop without a jump.
set -euo pipefail
cd "$(dirname "$0")/../../.."
garden="$1"
out=reboot/films/r6
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
N=156 # 6.5 s at 24 fps
size="scale=432:960:flags=lanczos,setsar=1,format=yuv444p"
# a square-ish frame on a tall view: its top and bottom rows are plain studio, so they are carried on up and down
tall="crop=600:1000,scale=432:720:flags=lanczos,pad=432:960:0:120,fillborders=0:0:120:120:smear,setsar=1,format=yuv444p"
hold="tpad=stop_mode=clone:stop_duration=6,fps=24,trim=end_frame=$N,setpts=PTS-STARTPTS"
x264="-c:v libx264 -preset veryfast -qp 6 -pix_fmt yuv444p"
f=reboot/frames/r6/ply/phone
{ for i in "$f"/fan/*.webp; do echo "file '$PWD/$i'"; done; for i in "$f"/orbit/*.webp; do echo "file '$PWD/$i'"; done; } |
  sed -E "s#'/([a-z])/#'\1:/#" >"$tmp/ply.txt"
ffmpeg -v error -y -framerate 14 -i reboot/frames/r1/c/phone/%03d.webp -vf "$tall,$hold" $x264 "$tmp/0.mkv" &
ffmpeg -v error -y -framerate 24 -start_number 45 -i "$garden/%03d.jpg" \
  -vf "crop=576:1280:224:110,eq=gamma=1.22:saturation=1.08,$size,$hold" $x264 "$tmp/1.mkv" &
ffmpeg -v error -y -r 19 -f concat -safe 0 -i "$tmp/ply.txt" -vf "$tall,$hold" $x264 "$tmp/2.mkv" &
ffmpeg -v error -y -i $out/wpc-phone.mp4 -vf "crop=630:1400:135:120,$size,setpts=1.3*PTS,$hold" $x264 "$tmp/3.mkv" &
ffmpeg -v error -y -i $out/nfc-phone.mp4 -vf "crop=675:1500:112:60,$size,setpts=1.25*PTS,$hold" $x264 "$tmp/4.mkv" &
wait
g=""
for i in 0 1 2 3 4; do
  g+="[$i:v]split[a$i][b$i];[a$i]trim=start=0.5,setpts=PTS-STARTPTS[t$i];[b$i]trim=end=0.5,setpts=PTS-STARTPTS[h$i];"
  g+="[t$i][h$i]xfade=transition=fade:duration=0.5:offset=5.5[v$i];"
done
ffmpeg -v error -y -i "$tmp/0.mkv" -i "$tmp/1.mkv" -i "$tmp/2.mkv" -i "$tmp/3.mkv" -i "$tmp/4.mkv" -filter_complex \
  "$g[v0][v1][v2][v3][v4]hstack=inputs=5,format=yuv420p,split[d][m];[m]scale=1350:600:flags=lanczos[p]" \
  -map "[d]" -c:v libx264 -preset slow -crf 24 -g 48 -movflags +faststart -an $out/ways-desk.mp4 \
  -map "[p]" -c:v libx264 -preset slow -crf 25 -g 48 -movflags +faststart -an $out/ways-phone.mp4
# the stills: the first frame until the film plays; a later one, everything open, for reduced motion
for d in desk phone; do
  ffmpeg -v error -y -i $out/ways-$d.mp4 -frames:v 1 -c:v libwebp -quality 82 $out/ways-$d-first.webp &
  ffmpeg -v error -y -ss 4.6 -i $out/ways-$d.mp4 -frames:v 1 -c:v libwebp -quality 82 $out/ways-$d-still.webp &
done
wait
