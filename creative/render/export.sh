#!/bin/bash
set -euo pipefail
# Run at project root on macOS. FFMPEG can be an absolute binary path.
ff=${FFMPEG:-ffmpeg}
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
swiftc -O creative/render/main.swift -o "$out/render"
for scene in "$@"; do
  names=(emblem software industrial design automation students)
  name=${names[$scene]}
  w=720; h=1280; still=4320x7680
  if [ "$scene" = 0 ]; then w=960; h=960; still=7680x7680; fi
  echo "Rendering $name"
  "$out/render" "${still%x*}" "${still#*x}" 1 "$scene" 1 | "$ff" -v error -f rawvideo -pix_fmt rgba -s "$still" -i - -frames:v 1 -y "creative/$name-8k.png"
  "$ff" -v error -i "creative/$name-8k.png" -vf scale=$w:$h:flags=lanczos -quality 91 -y "assets/images/$name-poster.webp"
  "$out/render" "$w" "$h" 360 "$scene" 2 | "$ff" -v error -f rawvideo -pix_fmt rgba -s "${w}x${h}" -r 60 -i - -an -c:v libx264 -threads 4 -crf 19 -pix_fmt yuv420p -movflags +faststart -y "assets/motion/$name.mp4"
done
