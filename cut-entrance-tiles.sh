#!/bin/bash
# Cut street tiles from the entrance background using the existing cut-spritesheet skill

cd "$(dirname "$0")/.."

echo "Cutting street tiles from entrance background..."
npx tsx scripts/cut-spritesheet.ts "public/assets/backgrounds/entrance-far.png" \
  --output-dir "public/assets/tiles/entrance-street" \
  --action "entrance-street" \
  --padding 4 \
  --alpha-threshold 15 \
  --min-area-ratio 0.0008

echo "Done! Street tiles saved to public/assets/tiles/entrance-street/"
