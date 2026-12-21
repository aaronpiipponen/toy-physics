## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1 (completed): `js/clock.js`, the `step` and `fps` readout counters, and `mountApp(document, hooks)` returning `update(world, stepMs, frameRate)`.
**Scope:** give every control (`button`, `select`, `input`) an accessible name check in `check.mjs` and a visible focus indicator in `style.css`; start the page paused when `prefers-reduced-motion: reduce` matches, through the existing Pause state; and verify the page-level phone-width clauses of item 64 (no horizontal scroll and no overlapping controls outside the grouped panel). E2 owns only the page-level clauses of item 64; the control size, gap, panel-width, clipping and readout-region clauses belong to E4.
**Gate level:** standard - control semantics, the browser's reduced-motion setting and page layout at phone width, with no durable state, config or security seam; targeted headless checks plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds the accessible-name check, the combined focus-visible selector, the initial paused state from the reduced-motion media query, and objective browser checks at desktop and phone width. It reads the media query once at page load and adds no change listener, no runtime re-check of the accessibility tree, no per-control focus overrides and no new module. It does not restyle the panel, change control sizes, group panel sections or edit docs; those belong to E4, E5 and E3.

**Current state (verified):**
- `index.html` - `header.hud` holds `section.readout` (six `span.counter` entries with `output` ids `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`), four `section.panel-group` sections (`tools`, `toggles`, `scenarios`, `camera`), `button#pause-button` (text `Pause`, `aria-pressed="false"`) and `button#reset-button` (text `Reset`). `main.stage` holds `canvas#scene` with `aria-label="Physics playground canvas"`. `<meta name="viewport" content="width=device-width, initial-scale=1">` is present. No `select` or `input` element exists yet.
- `style.css` - `body` is a flex column with `height: 100%` and `margin: 0`; `.hud` is `display: flex; flex-wrap: wrap` with `gap: 8px 16px` and `padding: 10px 14px`; `.readout, .panel-group` use `display: contents`; `.counter` is `font-size: 15px`; `button` has padding, border and colors; `button:focus-visible` draws `outline: 2px solid #a98ae0; outline-offset: 2px;`; `.stage` is `flex: 1; min-height: 0`; `#scene` is `display: block; width: 100%; height: 100%`. No `select:focus-visible` or `input:focus-visible` rule exists.
- `js/app.js` - `mountApp(document, hooks)` returns `update(world, stepMs, frameRate)`; its internal `let paused = false`; the Pause click handler flips `paused`, sets the button text to `Play` or `Pause`, writes `aria-pressed` from `paused`, and calls `hooks.onTogglePause(paused)`. The Reset click handler calls `hooks.onReset()`.
- `js/main.js` - declares `let paused = false` and calls `mountApp(document, { onReset, onTogglePause })`; `frame()` steps through `advanceClock(clock, elapsed, ...)` only when `!paused`, draws and calls `update(world, stepStats.stepMs, fps)`.
- `check.mjs` - a sequential Node script with module imports only; it asserts deterministic opening state, ids, 600-tick snapshots, the grab pull, recorded events and the E1 clock checks, then prints `ok`. It never reads `index.html`.
- `docs/requirements.md` - items 62, 63 and 64 already state the behavior this phase implements.

**Read first (do not invent):**
- `docs/requirements.md` - items 62 to 64, especially item 64's split between page-level no-scroll/no-overlap (E2) and control size, gaps, panel width and counter wrapping (E4).
- `index.html` - exact control tags, button ids and text, readout and panel-group markup.
- `style.css` - `.hud`, `.readout, .panel-group`, `button:focus-visible`, `.stage` and `#scene` rules as listed above.
- `js/app.js` - `mountApp(document, hooks)`, its `paused` state, Pause click handler and returned `update`.
- `js/main.js` - `let paused = false`, the `mountApp` call with its hooks object, and `frame()`.
- `check.mjs` - the existing script layout, imports and final `console.log("ok")`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate and browser-load gate commands and the `toy-physics-serve` lock.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` port 8911 for the browser check.

**Build plan:**
1. `js/main.js` - before the `mountApp` call, read the media query once: `const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;`. Initialize `let paused = reducedMotion;` and add `initialPaused: reducedMotion` to the hooks object passed to `mountApp` (the object gains `initialPaused`, a boolean). Keep the existing `onReset` and `onTogglePause` hooks unchanged.
2. `js/app.js` - `mountApp(document, hooks)` keeps the same `(document, hooks)` signature. Initialize its local `let paused = hooks.initialPaused;` and before attaching listeners set the Pause button's initial text and state with the same mapping the click handler uses: `pauseButton.textContent = paused ? "Play" : "Pause";` and `pauseButton.setAttribute("aria-pressed", String(paused));`. Update the doc comment describing the hooks' initial paused state.
3. `style.css` - replace the `button:focus-visible` selector with `button:focus-visible, select:focus-visible, input:focus-visible` and keep the existing `outline: 2px solid #a98ae0; outline-offset: 2px;` values, reusing that existing focus outline.
4. `check.mjs` - import `readFileSync` from `node:fs` and read `index.html` with `readFileSync(new URL("./index.html", import.meta.url), "utf8")`. Strip HTML comments, then for every `<button>` element, `<select>` element and `<input>` tag (inputs have no inner text), compute its accessible name as a non-empty `aria-label="..."` attribute value or, for elements with inner text, the inner content with tags stripped and whitespace trimmed. Throw naming the control when both are empty, and throw when no control is found. Update the file header comment to mention the accessible-name check. Keep the other assertions unchanged.
5. Docs - no `docs/` page changes: `docs/requirements.md` items 62 to 64 already state this behavior, and `README.md` belongs to E3.

**Callers / wiring to update:**
- `js/main.js`, `mountApp` call - pass `initialPaused` in the hooks object and initialize `paused` from the media query result.
- `js/app.js`, `mountApp(document, hooks)` - read `hooks.initialPaused` and apply it to the Pause button's text and `aria-pressed`. This is the only caller of `mountApp`.
- `index.html` - no markup change; the accessible-name check reads its existing buttons and future control elements.
- `check.mjs` - reads `index.html` from disk; it stays a Node script and imports no DOM API.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/main.js` - changed: read `prefers-reduced-motion` at load, start paused and pass `initialPaused`.
- `js/app.js` - changed: apply `hooks.initialPaused` to the Pause button text and `aria-pressed`.
- `style.css` - changed: focus-visible rule covers `button`, `select` and `input`.
- `check.mjs` - changed: accessible-name assertion over the controls in `index.html`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Apply focus styling by control element selectors (`button`, `select`, `input`), never by a control-specific class or id.
- Do not hide phone-width overflow with `overflow-x: hidden` or a similar clip; the page layout must hold without horizontal scroll.
- Do not add a `matchMedia` change listener or re-apply the reduced-motion setting after page load.
- Keep `check.mjs` free of timing assertions and free of DOM APIs.
- Permanent comments never name a plan or a phase.
- Stay inside E2: no control sizing, gap, panel grouping, panel-width, counter wrapping or visual restyling (E4 and E5), and no `README.md` edit (E3).

**Tests:**
- New/changed/deleted: `check.mjs` - accessible-name assertion over the `button`, `select` and `input` controls in `index.html`: every control has a non-empty `aria-label` or non-empty inner text, and at least one control is found. Adapt the existing script inline; zero new test functions (REPO-RULES §3a budget is 0/0 for this phase).
- Fast gate: `node check.mjs`; `node --check` per `js/` file (`js/app.js`, `js/bodies.js`, `js/clock.js`, `js/cloth.js`, `js/events.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/vec2.js`, `js/world.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `js/main.js`, `js/app.js` and `style.css` change. Take the `toy-physics-serve` lock and serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` (8911) with `python3 serve.py --port 8911`, capture its PID, stop only that PID, and confirm the port no longer listens before releasing the lock. Agent generation: not touched.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Browser load gate: serve the root on port 8911 under the `toy-physics-serve` lock. At 960x540 and at 390x844, open the page and confirm the tick counter advances, `step ms` and `fps` show beside `tick`, and the console shows zero errors. At 390x844 confirm `document.documentElement.scrollWidth` and `document.body.scrollWidth` do not exceed the viewport width, and the bounding boxes of the Pause button, Reset button and each readout counter do not intersect.
- Focus: with the page loaded, press Tab to focus Pause and Tab again to focus Reset. Confirm each control shows the focus outline: computed `outline-style: solid`, `outline-width: 2px`, `outline-color: rgb(169, 138, 224)` and `outline-offset: 2px`.
- Reduced motion: emulate `prefers-reduced-motion: reduce` before loading the page. Confirm the Pause button reads `Play` with `aria-pressed="true"`, the tick counter stays at `0` while frames draw, and `step ms` and `fps` show. Click `Play` and confirm the button reads `Pause` with `aria-pressed="false"` and the tick advances. Load the page again without the reduced-motion setting and confirm the button reads `Pause` with `aria-pressed="false"` and the tick advances.
- Save screenshots at desktop and phone width in `/tmp/opencode/` and state what each shows.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/main.js` reads `window.matchMedia("(prefers-reduced-motion: reduce)").matches` at load, starts paused when it matches, and passes `initialPaused` to `mountApp`.
- [ ] `js/app.js` reflects `hooks.initialPaused` on the Pause button text and `aria-pressed`.
- [ ] `style.css` gives `button`, `select` and `input` the existing visible focus outline.
- [ ] `check.mjs` fails when a control in `index.html` lacks text and `aria-label`, and passes with the current markup.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted (expected 0 added, 0 deleted).
- [ ] Fast phase gate and the browser load gate pass; no slow gate.
- [ ] No `docs/` page needs a change for this behavior; `docs/requirements.md` items 62 to 64 stay accurate.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/E2-responsive-layout-and-accessibility.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** every control (`button`, `select`, `input`) has an accessible name enforced by `check.mjs` and the shared visible focus outline; the page starts paused with `Play` and `aria-pressed="true"` when `prefers-reduced-motion: reduce` matches; and the page has no horizontal scroll or overlapping controls at phone width.
