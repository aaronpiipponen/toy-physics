## Phase C5 - User-test remediation: pause key, trails, pressed state and opening view (done)

**Status:** done.

**Frozen contracts later phases depend on:**
- `js/app.js` keydown listener: `Space` calls the one `togglePause()` path with `preventDefault`, behind the existing modifier and repeat guard. `KeyP`, `KeyS` and `KeyR` keep their cases.
- `index.html` header holds a `.shortcuts` paragraph listing the shortcuts as plain visible text. No new control.
- `style.css` rule `button[aria-pressed="true"]` sets background and border to `#a98ae0` and color to `#232434`, with no box-affecting property. Every selected tool and on toggle shows the pressed state through the `aria-pressed` writes in `js/app.js`.
- `js/world.js` exports `TRAIL_LENGTH` = 120, `clearTrails(world)` (empties `world.trails`), `VIEW_FLOOR_MARGIN` = 48, and `worldHeightForView(viewHeight)` = `Math.max(1, viewHeight - VIEW_FLOOR_MARGIN)`.
- `js/main.js` creates and resets the world and sets `world.height` on resize through `worldHeightForView(viewHeight)`. `onToggleTrails(on)` calls `clearTrails(world)` on both transitions.
- `js/render.js` draws trails at `lineWidth` 2 when `showTrails` is true. `drawWorld` signature unchanged.
- Drag semantics and the recorded-event path are unchanged by this phase.
- `check.mjs` proves the trail clear and repopulation, the opening-view height and settled body bottoms, and the `aria-pressed` rule, `Space` text in `index.html` and the `"Space"` case in `js/app.js`. Zero new test functions.
- `docs/interaction.md` states the trail clear at toggle-off, the pressed state on selected tools and on toggles, and `Space` beside `P` for pause in the Keyboard controls list.
