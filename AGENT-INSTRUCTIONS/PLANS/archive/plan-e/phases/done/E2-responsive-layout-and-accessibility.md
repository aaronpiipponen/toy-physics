## Phase E2 - Responsive layout and accessibility

**Status:** done.
**Depends on:** E1 (done).
**Gate level:** standard.

**Contract:**
- `js/app.js`, `mountApp(document, hooks)`: computes the initial paused state from `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches` and applies it through one local state path that sets `paused`, sets the Pause button text to `Play` when paused and `Pause` otherwise, sets `aria-pressed` to `String(paused)`, and calls `hooks.onTogglePause(paused)`. Mount calls that path once and the Pause click toggles through it. `mountApp(document, hooks)` and the returned `update(world, stepMs, fpsRate)` keep their signatures.
- `style.css`: the control focus rule is `button:focus-visible, select:focus-visible, input:focus-visible` with a `2px solid #a98ae0` outline and `outline-offset: 2px`.
- `check.mjs` reads `index.html`, finds every `<button>`, `<select>` and `<input>`, and fails when a control has no non-empty `aria-label` and, for a `<button>`, no non-empty text content after removing nested tags. It also fails when no control element is found. Existing checks stay unchanged.
- No docs page changed. No test function added.

**Invariants kept:**
- One paused path: the `paused` value in `js/app.js`, the Pause button text and `aria-pressed`, and `hooks.onTogglePause(paused)` to `js/main.js`. No second paused flag, media-query listener, persisted preference or `js/main.js` edit.
- Control presentation addresses elements by selector (`button`, `select`, `input`), never another control's id or class.
- No build step, backend, dependency, external asset or absolute path. No permanent comment names a plan or a phase.

**Recorded run and gates:**
- Receipt revision `cb9522c..f64af13`. `node check.mjs` printed `ok`. `node --check` passed for each `js/` file. `python3 -m py_compile serve.py` and `git diff --check` passed. Browser load under the `toy-physics-serve` lock on 127.0.0.1:8912 at 1280 by 800 and 390 by 844 had zero console errors, an advancing tick counter, phone `scrollWidth <= clientWidth`, no overlapping controls and no control overlapping the canvas, a solid 2px focus outline on Pause and Reset at both widths, and inspected screenshots. Reduced motion at 390 by 844 started with `Play`, `aria-pressed="true"` and tick 0, and resumed through the button to `Pause`, `aria-pressed="false"` with the tick advancing. The server stopped with its captured PID, the port no longer listened and the lock was released. Not run: agent generation (agent files and models unchanged), slow gate (none required).

**Guarantees later phases rely on:**
- The Pause button applies its state through one path in `js/app.js`, so reduced motion starts paused through the same state and `hooks.onTogglePause` the button uses.
- `check.mjs` checks every control in `index.html` for an accessible name, and the focus-visible rule covers `button`, `select` and `input`.
- The page-level phone-width clauses of item 64 hold in the starting column layout; panel grouping, panel width, control height, control gaps, labels and the fixed readout region belong to E4.

**Carry-over:**
- `js/app.js` line 1 header sentence mentions `aria-pressed` on toggles and tools, which `index.html` does not contain. E4 replaces the header with a sentence describing the HUD counters and Pause and Reset button wiring.
