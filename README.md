# FirmForge Simulator

A fictional collections-firm simulation game. All firms, clients and people in it are fictional.

## Files
- `index.html` - the page
- `src/styles.css` - the styles (moved out of index.html, formatted, no changes to the rules)
- `src/game.js` - the game code (moved out of index.html and formatted with Prettier)
- `tests/smoke.cjs` - quick checks: `node tests/smoke.cjs`

## Note about the code
`src/game.js` came from a machine-compressed bundle, so many names are short and scrambled (like `ve`, `Mt`). Formatting made it readable line by line, but the original names are not recoverable. Future features should be added as small new files that connect to the game through a small, named interface, instead of rewriting this file.
