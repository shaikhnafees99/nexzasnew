#!/bin/bash
# Run at project root after exporting the 60 fps masters.
set -euo pipefail
ff=${FFMPEG:-ffmpeg}
for key in emblem software industrial design automation students; do
  master="assets/motion/$key.mp4"
  width=540
  if [ "$key" = emblem ]; then width=640; fi
  "$ff" -v error -i "$master" -vf "scale=$width:-2:flags=lanczos" -an -c:v libx264 -threads 3 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart -y "assets/motion/hero-$key.mp4"
  if [ "$key" != emblem ]; then
    "$ff" -v error -i "$master" -vf scale=360:640:flags=lanczos -an -c:v libx264 -threads 3 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart -y "assets/motion/card-$key.mp4"
    "$ff" -v error -i "$master" -frames:v 1 -vf scale=360:640:flags=lanczos -quality 82 -y "assets/images/card-$key.webp"
  fi
done
