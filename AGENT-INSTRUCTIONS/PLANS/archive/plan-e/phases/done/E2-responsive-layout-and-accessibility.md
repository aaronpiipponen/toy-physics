## Phase E2 - Responsive layout and accessibility [DONE]

Implemented and verified. Build instructions retired. Later phases consume these frozen contracts:

- `js/main.js` reads `window.matchMedia("(prefers-reduced-motion: reduce)").matches` once at page load, initializes its `paused` state from that result, and passes `initialPaused` in the hooks object to `mountApp`. It adds no media-query change listener.
- `js/app.js`'s `mountApp(document, hooks)` reads `hooks.initialPaused`, writes the Pause button text (`Play` when paused, `Pause` otherwise) and `aria-pressed` (`"true"` when paused, `"false"` otherwise) before attaching listeners, and keeps the existing click, Reset and `update(world, stepMs, frameRate)` contracts from E1.
- `style.css` draws the one visible focus outline with the selector `button:focus-visible, select:focus-visible, input:focus-visible` (`outline: 2px solid #a98ae0; outline-offset: 2px`). Later controls take this outline by element selector without their own focus rules.
- `check.mjs` reads `index.html`, strips HTML comments, and throws when any `<button>`, `<select>` or `<input>` control has neither non-empty inner text nor a non-empty `aria-label`, or when no such control exists. It stays a DOM-free Node script with no timing assertions.
- Known carry-over: `js/app.js` line 1 has a two-sentence file header, fixed in E4; `docs/requirements.md` line 5 is a negative absence list, recorded in `docs-pass.md` for the release documentation pass.
