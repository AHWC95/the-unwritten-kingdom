# The Unwritten Kingdom — Object State Art Pack

These are four VGA-style pixel-art room-state plates, cropped from one consistent generated 2×2 artwork sheet and enlarged with nearest-neighbour scaling.

## Files
- `states/room-closed.png` — base room state.
- `states/wardrobe-open.png` — wardrobe open.
- `states/drawer-open.png` — desk drawer open.
- `states/candle-curtains.png` — brighter candle and shifted curtains.
- `states/source-state-sheet.png` — original 2×2 source sheet.

## Integration
These are complete room plates, not transparent object-only sprites. They can be used immediately for room-state swaps (cross-fade or instant swap). For the final layered approach, the wardrobe doors, drawer front/contents, curtain movement and flame should be redrawn/cut as transparent, pixel-aligned overlays over one unchanged background.

The game should load these from the repository root under `states/`. Keep the ornate interface frame and Tobin sprite as separate layers.
