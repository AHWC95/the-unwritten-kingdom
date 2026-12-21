# The Unwritten Kingdom — Bedroom Art Pack

This pack contains the borderless, VGA-inspired Thistlewick bedroom artwork and alternate room-state plates.

## Contents

- `backgrounds/bedroom-main.png` — high-resolution, wide bedroom background. No metal UI frame, no character, no text.
- `states/` — separate full-room plates for different object states:
  - idle room / wardrobe closed
  - wardrobe open
  - nightstand drawer open
  - desk drawer open
  - window open / curtains moved
  - brighter candle variation
- `source-sheets/` — original generated 2×2 state sheets, preserved for reference.

## Important integration note

The state images are **full-room state plates**, not transparent object-only overlays. They are useful immediately for prototyping room-state swaps. For the final engine, the ideal setup is to cut the wardrobe doors, drawer fronts, window/curtains, candle flames and waterfall into transparent, pixel-aligned overlays above one stable background. That avoids tiny scene differences between generated plates and allows independent looping animations.

The ornate metal interface frame should remain a separate overlay layer, as requested.

## Suggested game layering

1. Background plate
2. Object-state overlays (wardrobe, drawers, window, candle, waterfall, ivy)
3. Tobin character sprite
4. Foreground occluders (e.g. bed footboard / rug edge where needed)
5. Ornate metal UI frame overlay
6. Dialogue and inventory UI

All artwork is supplied as PNG. The generated state sheets are preserved so individual states can be recut or aligned during implementation.
