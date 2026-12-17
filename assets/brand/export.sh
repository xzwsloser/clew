#!/bin/sh
# Run with librsvg installed after editing the SVG master.
set -eu
cd "$(dirname "$0")"
for size in 16 24 32 64 128 256 512; do
  rsvg-convert -w "$size" -h "$size" clew-icon.svg -o "clew-icon-$size.png"
done
cp clew-icon.svg ../../packages/plugin/icon.svg
cp clew-icon.svg ../../website/assets/clew-icon.svg
