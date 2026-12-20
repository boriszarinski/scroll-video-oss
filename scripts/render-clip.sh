#!/usr/bin/env bash
# Renders the original demo clip (8 s Mandelbrot zoom). Every frame is a keyframe so scroll seeking is instant.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/render_frames.py \
  | ffmpeg -hide_banner -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 30 -i - \
      -vf format=yuv420p -c:v libx264 -preset slow -crf 24 -g 1 -keyint_min 1 -sc_threshold 0 -movflags +faststart -an public/zoom.mp4
ffmpeg -hide_banner -loglevel error -y -i public/zoom.mp4 -frames:v 1 -q:v 3 public/poster.jpg
ls -la public
