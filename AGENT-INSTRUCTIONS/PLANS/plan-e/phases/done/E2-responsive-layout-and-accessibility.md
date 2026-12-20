## Phase E2 - Responsive layout and accessibility

**Frozen contract.** Later phases build on these decisions and guarantees.

**Focus and control styling.** `style.css` carries one focus rule, `button:focus-visible, select:focus-visible, input:focus-visible`, with `outline: 2px solid #a98ae0; outline-offset: 2px`. Presentation stays by element selector, never by control id or `data-group`.

**Accessible names.** Every `button`, `select` and `input` in `index.html` carries non-empty text or an `aria-label`. `check.mjs` reads `index.html` with `node:fs` and fails when one of those elements has neither; an `input` requires an `aria-label`, while a `button` or `select` also satisfies it by its stripped, trimmed text. The check is inline in the one script and adds no test function.

**Reduced-motion start.** `js/main.js` reads `matchMedia("(prefers-reduced-motion: reduce)").matches` into its one `paused` flag and passes it to `mountApp(document, hooks, initiallyPaused = false)`. `mountApp` seeds its local `paused` from that third argument, applies the same `Play`/`Pause` text and `aria-pressed` value through its local display function at mount, and toggles both on Pause click before calling `hooks.onTogglePause(paused)`. No second paused flag exists and no media-query change listener is added. `mountApp` still returns `update(world, stepMs, frameRate)`.

**Page-level phone-width hold.** At 1280 by 800 and 390 by 844 the document scroll width equals the viewport width and the Pause and Reset bounding rects do not overlap. `matchMedia` lives only in `js/main.js`; DOM-free modules stay DOM-free.

**Exit state.** Every control carries an accessible name and shows the shared focus outline at desktop and phone width, reduced motion starts the simulation paused with the Pause button showing `Play` and `aria-pressed="true"`, and the page holds at phone width with no horizontal scroll or overlapping controls.
