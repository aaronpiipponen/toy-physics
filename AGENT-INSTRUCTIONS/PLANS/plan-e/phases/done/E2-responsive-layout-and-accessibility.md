## Phase E2 - Responsive layout and accessibility (frozen contract)

**Status:** done.
**Depends on:** E1 (frozen contract in `phases/done/E1-performance-counts-and-the-stress-preset.md`).

**Contract guarantees:**
- `js/app.js` `mountApp(document, hooks, initialPaused)` sets `let paused = initialPaused` and renders the Pause button through one `renderPaused()` helper on mount and in the click listener before `hooks.onTogglePause(paused)`: text `Play` and `aria-pressed="true"` when paused, text `Pause` and `aria-pressed="false"` when playing. The returned `update(world, stepMs, frameRate)` is unchanged.
- `js/main.js` sets `let paused = matchMedia("(prefers-reduced-motion: reduce)").matches` once at load and passes it as the third argument to `mountApp`. This is the only paused state; no preference listener exists.
- `style.css` `:focus-visible` rule covers `button`, `select` and `input` with `outline: 2px solid #a98ae0` and `outline-offset: 2px`.
- `check.mjs` reads `index.html` and requires every `button`, `select` and `input` element to have non-empty visible text (for a button) or a non-empty `aria-label`, and throws when no control is matched.
- Browser load evidence: at 960 by 540 the tick advances with zero console errors; at 390 by 844 `document.documentElement.scrollWidth` equals `clientWidth` (390), no two controls overlap, the tick advances and there are zero console errors; reduced motion starts paused at tick 0 with `Play` and `aria-pressed="true"` and a click resumes with `Pause` and `aria-pressed="false"`; Tab focus shows a solid 2 px outline on `#pause-button` and `#reset-button`.
- No permanent docs changed; the phase adds no new test functions.

**Carry-over findings:** none.
