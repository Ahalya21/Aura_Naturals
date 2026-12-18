#!/usr/bin/env bash
# Usage: ./scripts/make-frames.sh <video.mp4> <name> <frame-count>
# e.g.   ./scripts/make-frames.sh snap.mp4 snap 120
# Makes public/frames/<name> (1920px wide) and public/frames/<name>-m (720px wide, for phones).
# Set the same count in src/config.ts.
set -euo pipefail
v="$1"; n="$2"; c="${3:-120}"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v")
fps=$(python3 -c "print($c/$dur)")
for pair in "$n:1920" "$n-m:720"; do
  d="${pair%%:*}"; w="${pair##*:}"; mkdir -p "public/frames/$d"
  ffmpeg -y -i "$v" -vf "fps=$fps,scale=$w:-2" -frames:v "$c" -c:v libwebp -quality 78 "public/frames/$d/%04d.webp"
done
