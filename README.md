# The Unwritten Kingdom

A browser-based, classic verb-driven fantasy point-and-click adventure.

## Run locally
Open `index.html` in a modern browser, or serve this folder with any static web server.

## Architecture
- `index.html` — game shell and UI
- `css/game.css` — VGA-inspired interface styling
- `js/game.js` — movement, hotspots, commands, inventory and puzzle state
- `assets/backgrounds/` — painted room backgrounds
- `assets/characters/` — transparent Tobin sprite atlas

The room artwork is a single image layer. Interactive hotspots are separate invisible DOM elements, and Tobin is drawn independently on a transparent canvas above the background.

## First room puzzle
1. Look beneath the bed pillow and pick up the bent hairpin.
2. Use the hairpin on the locked desk drawer.
3. Pick up the scissors from the open drawer.
4. Use the scissors on the tangled bedroom door.
5. Discover the rather unfortunate state of the staircase.

## Art notes
The initial bedroom and Tobin sprite artwork are being added as separate assets. The sprite atlas is arranged as a 4×4 grid; the engine uses its frames for character animation.