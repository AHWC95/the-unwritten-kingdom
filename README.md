# The Unwritten Kingdom — Chapter I

A browser-based verb-command fantasy point-and-click adventure.

## Run
Open `index.html` in a browser, or serve the repository with a static web server.

## First room
- `backgrounds/bedroom-base.svg` — the new full-room bedroom illustration, drawn at the game's 1672×941 scene resolution.
- `states/door-cleared.svg`, `states/door-open.svg`, `states/wardrobe-open.svg`, `states/drawer-open.svg` and `states/window-open.svg` — full-frame, pixel-aligned object-state overlays controlled by the puzzle state.
- `assets/characters/tobin-sprites.png` — Tobin sprite atlas, rendered on a separate canvas.
- `states/` and `the-unwritten-kingdom-object-states-pack/states/` — generated alternate room-state art and source sheets retained for future layer preparation.
- `css/game.css` — game frame, responsive layout and ambient candle/water animation.
- `js/game.js` — Tobin movement, invisible hotspots, command verbs, inventory and first-room puzzle.

## Commands
Look, Talk, Open, Close, Use, Pick Up, Push and Pull.

## First-room puzzle
1. Look at the bed and pillow; pick up the bent hairpin.
2. Select Use, then use the hairpin on the writing desk to unlock its drawer.
3. Pick up the small scissors from the open drawer.
4. Use the scissors on the ivy-covered bedroom door.
5. Open the door to discover that the staircase has become a waterfall.

The wardrobe and window can also be opened and closed. Hotspots are intentionally invisible until keyboard-focused; there are no bright bounding boxes over the art.

## Bedroom illustration
The first room now uses a purpose-built full-scene SVG illustration and transparent, full-frame SVG state overlays. The door starts covered in magical vines; using the scissors swaps in the cleared-door art, and opening it reveals the waterfall beyond. Wardrobe, desk drawer and window states each have their own aligned overlay, so the room composition does not jump or crop when an object changes. The ornate metal interface frame remains separate from the bedroom background.


## Latest first-room polish
- Starts from the idle bedroom state; wardrobe is closed at launch and uses the open-state plate when opened.
- Tobin is rendered larger with a slower, smoother movement step.
- Three separate candle flame overlays are animated independently.
- The curtain sway effect has been removed; waterfall shimmer only appears when the door is opened.
