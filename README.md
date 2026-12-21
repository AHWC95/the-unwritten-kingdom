# The Unwritten Kingdom — Chapter I

A browser-based, verb-driven fantasy point-and-click adventure.

## Run
Open `index.html` in a browser, or serve the repository with a static web server.

## First-room architecture
- `backgrounds/bedroom-main.png` — the uploaded borderless 1672×941 bedroom illustration.
- `assets/characters/tobin-sprites.png` — separate character artwork, drawn on a transparent canvas layer.
- `states/` — alternate generated artwork crops for reference and future state-overlay preparation.
- `source-sheets/` — original 2×2 state sheets.
- `css/game.css` — VGA-inspired frame, layout and ambient candle/water animation.
- `js/game.js` — movement, invisible hotspots, commands, inventory and puzzle state.

## Important art integration note
The main bedroom image is a single painted background plate. It currently depicts several objects already open (including the wardrobe, desk drawer and bedroom door). The files in `states/` are cropped scene fragments, not pixel-aligned transparent object overlays or complete replacement backgrounds. They are preserved as visual references; do not swap them as full-scene backgrounds. The next art-production step is to create aligned transparent layers for wardrobe doors, drawers, window/curtains, candle flame and door/vines, then connect those layers to the corresponding game states.

The ornate metal interface frame remains a separate overlay and is intentionally not baked into the bedroom artwork.

## Commands
Look, Talk, Open, Close, Use, Pick Up, Push and Pull.

## Initial puzzle
The original intended sequence is to find the bent hairpin, use it on the desk drawer, collect the scissors and clear the magical tendrils from the door. The currently uploaded background shows the door open already, so the final locked-door puzzle needs a matching closed-door background/overlay before it can be presented as intended.
