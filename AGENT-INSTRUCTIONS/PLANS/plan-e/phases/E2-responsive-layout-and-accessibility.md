## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1 (done).
**Scope:** every control in `index.html` (`button`, `select`, `input`) carries an accessible name and shows a visible focus indicator, with a headless check in `check.mjs` that every control element in `index.html` carries a non-empty `aria-label` or, for a `<button>`, non-empty text content; `prefers-reduced-motion: reduce` starts the page paused on the built preset through the existing Pause state (`hooks.onTogglePause(paused)` and the Pause button); and the page-level phone-width clauses of item 64: no horizontal scroll and no overlapping controls outside the grouped panel (items 62 to 64). E2 does not own panel grouping, control size, gaps, panel width, label and counter wrapping or readout styling. E4 owns those clauses of item 64 and item 65.
**Gate level:** standard - user-visible accessibility and reduced-motion behavior, no durable state, config or security seam. The targeted HTML check, fast gate and browser load at desktop and phone width bound the risk.
**Simplicity statement:** this phase adds the control-name check, the control-element focus indicator and reduced-motion initial pause. It adds no second paused flag or media-query listener, no other motion behavior, no layout rules beyond the element focus selector and no panel styling. The wrapped header and full-width canvas carry no fixed-width or overflow-causing rule, so the browser check proves the phone-width clauses and E4 restructures the panel later. E2 deletes no legacy code.

**Current state (verified):**
- `index.html` - `header.hud` holds `section.readout` (`aria-label="Readout"`) with `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles` and `counter-constraints`, then four `section.panel-group` elements with `data-group` `tools` (empty), `toggles` (button `#pause-button`, text `Pause`, `aria-pressed="false"`), `scenarios` (button `#reset-button`, text `Reset`) and `camera` (empty), each with an `aria-label`. `main.stage` holds `canvas#scene` with `aria-label`. Every control is a `<button>` with text, and no `select` or `input` exists.
- `style.css` - `html, body` are `height: 100%; margin: 0;`. `body` is a flex column. `.hud` is `display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 10px 14px;`. `.readout` and `.panel-group` use `display: contents`. `.counter` is 15px. `button` carries the control styling. `button:focus-visible` draws a `2px solid #a98ae0` outline with `outline-offset: 2px`. `.stage` is `flex: 1; min-height: 0;` and `#scene` is `display: block; width: 100%; height: 100%`. No rule sets a fixed width, minimum width, negative margin or transform, and `.hud` wraps its items.
- `js/app.js` - `mountApp(document, hooks)` finds the counters and the Pause and Reset buttons and holds `let paused = false`. The Pause click handler flips `paused`, sets `pauseButton.textContent` to `Play` or `Pause`, sets `aria-pressed` to `String(paused)` and calls `hooks.onTogglePause(paused)`. Reset calls `hooks.onReset()`. The returned `update(world, stepMs, fpsRate)` writes tick, step, fps, bodies, particles and constraints.
- `js/main.js` - `let paused = false;` precedes `const update = mountApp(document, { onReset() {...}, onTogglePause(nextPaused) { paused = nextPaused; } });`. `frame()` calls `advanceClock(clock, elapsed, ...)` only when `!paused`.
- `check.mjs` - headless checks for the world, ids, outlines, grab, events and the fixed tick clock. It does not read `index.html`.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists. The starting page elements are pending the user's acceptance.

**Read first (do not invent):**
- `docs/requirements.md` - items 62, 63 and 64. Item 65 belongs to E4 and item 71 to E5.
- `index.html`, `style.css`, `js/app.js`, `js/main.js` and `check.mjs` - the signatures and rules above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - the fast phase gate and browser-load gate.
- `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` - the hard invariants.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no reference element is accepted.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the `base_url` port for the local server.

**Build plan:**
1. `js/app.js`, `mountApp` - compute the initial paused state from `document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches`, then set the Pause button text to `Play` when paused and `Pause` otherwise, set `aria-pressed` to `String(paused)` and call `hooks.onTogglePause(paused)` once during mount. Use one local state-application function for that initial call and the click handler, so the click, the button state and the hook stay one path. Keep `mountApp(document, hooks)` and the returned `update(world, stepMs, fpsRate)` unchanged. Extend the `mountApp` doc comment with the reduced-motion initial paused behavior.
2. `js/main.js` - no edit. The `paused` binding in the hooks object receives the initial paused state from the `mountApp` hook call, so `advanceClock` runs zero ticks until the user activates Play.
3. `style.css` - replace the `button:focus-visible` selector with `button:focus-visible, select:focus-visible, input:focus-visible`. Keep the `2px solid #a98ae0` outline and `outline-offset: 2px` values. Change no other rule.
4. `check.mjs` - import `readFileSync` from `node:fs`, read `index.html` relative to the script (`new URL("./index.html", import.meta.url)`), and find every `<button>`, `<select>` and `<input>` element. Throw when an element has no non-empty `aria-label` attribute and, for a `<button>`, no non-empty text content after removing nested tags. Throw when no control element is found, so the check cannot pass vacuously. Keep the existing world, event and clock checks. Extend the file header sentence to include the control-name check.
5. `docs/` - no page changes. `README.md` belongs to E3, `docs/requirements.md` already states items 62 to 64, and item 68 is checked after the final merge.

**Callers / wiring to update:**
- `js/main.js:18-27` - the `onTogglePause(nextPaused)` hook sets the frame loop's `paused` value. `mountApp` calling `hooks.onTogglePause(paused)` during mount starts the loop paused under reduced motion. No caller edit is needed.
- `index.html` - no change. Every existing control is a button with text. The element focus selector and the `check.mjs` control-name check cover controls added later.
- `js/app.js` and `index.html` are shared with the interaction and scenarios plans. E2 edits only `js/app.js` and nothing in `index.html`. Merge overlaps resolve at merge.

**Config / schema / migrations:**
- None. The initial paused state is runtime state derived from the media query. No record is retained and nothing is saved. Retained records and their named consumer and owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: reduced-motion initial paused state sets the Pause button text, `aria-pressed` and `hooks.onTogglePause`.
- `style.css` - changed: the `:focus-visible` rule covers `button`, `select` and `input`.
- `check.mjs` - changed: accessible-name check over the control elements in `index.html`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Keep one paused path: the `paused` value in `js/app.js`, the Pause button text and `aria-pressed`, and `hooks.onTogglePause(paused)` to `js/main.js`. Do not add a second paused flag, a separate reduced-motion branch in `js/main.js`, a `matchMedia` change listener or a persisted preference.
- Address controls by element selector (`button`, `select`, `input`) in `style.css`. Never name another part's control id or class.
- Do not add panel grouping or styling, control height or gap rules, panel width rules, counter or label text-size, readout styling, or clipping and wrapping rules. E4 and E5 own those.
- Do not change the frame loop, `js/clock.js`, the readout counters or the `update(world, stepMs, fpsRate)` signature. E1 owns those.
- Add no new test function (REPO-RULES §3a). No check asserts a duration or a frame rate.
- The starting page elements carry no accepted-reference status in `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`. Do not add any.
- No build step, backend, dependency, external asset or absolute path.
- Permanent comments never name a plan or a phase.

**Tests:**
- Changed: `check.mjs` (script assertions, no new test functions). Every `<button>`, `<select>` and `<input>` in `index.html` carries a non-empty `aria-label` or, when it is a `<button>`, non-empty text content, and a page with no controls fails. Existing world, event and clock checks stay unchanged. Maximum 3 new test functions, not a quota; this phase adds zero.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `js/app.js` behavior and `style.css` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server PID captured. Cover desktop 1280 by 800, phone 390 by 844, reduced-motion emulation, control focus outline and the page-level phone-width layout. Keep screenshots at both widths, stop only the server started for the check with its captured PID, confirm the port no longer listens and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run `node check.mjs` and confirm it prints `ok` and exits 0.
- 2. Serve the root on the `base_url` port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, starting `serve.py` with its own captured PID. Open the page at 1280 by 800 and at 390 by 844. Confirm zero console errors, the tick counter advances and both screenshots are saved and inspected. At 390 by 844 confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth` (no horizontal scroll), no two visible controls overlap and no control overlaps the canvas.
- 3. Tab through the controls at both widths. Confirm each focused control shows the outline from `button:focus-visible, select:focus-visible, input:focus-visible` (`getComputedStyle(document.activeElement)` has `outlineStyle` `solid` and `outlineWidth` `2px`). Confirm each control's accessible name is its visible text.
- 4. With `prefers-reduced-motion: reduce` emulated at 390 by 844, load the page. Confirm the Pause button reads `Play`, `aria-pressed` is `true`, the tick counter stays at 0 while paused, and zero console errors appear. Activate the button and confirm it reads `Pause` with `aria-pressed="false"` and the tick counter advances.
- 5. Stop only the server started for this check with its captured PID, confirm the port no longer listens and release the `toy-physics-serve` lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Every control in `index.html` has a non-empty accessible name, and `check.mjs` verifies the control elements and fails when a control lacks a name or none is found.
- [ ] `prefers-reduced-motion: reduce` starts the page paused through the one Pause state path: the Pause button reads `Play` with `aria-pressed="true"`, `hooks.onTogglePause` pauses the frame loop, the tick counter stays at 0, and activating the button resumes.
- [ ] The focus-visible rule covers `button`, `select` and `input`, and every control shows the focus outline in the browser at both widths.
- [ ] At 390 by 844 the page has no horizontal scroll and no overlapping controls, with zero console errors at both widths.
- [ ] Named tests pass. Test budget respected (REPO-RULES §3a); the receipt reports functions added and deleted.
- [ ] Fast phase gate passes and the browser-load conditional gate passes with the server stopped and the lock released. No slow gate.
- [ ] No docs page is named for this phase. `README.md` and `docs/requirements.md` remain accurate and neither names a plan.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E2-responsive-layout-and-accessibility.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase, which stays `ready` and has no phase document.

**Exit:** the page loads paused under reduced motion, every control carries an accessible name and shows a visible focus outline, and at phone width the page has no horizontal scroll and no overlapping controls.
