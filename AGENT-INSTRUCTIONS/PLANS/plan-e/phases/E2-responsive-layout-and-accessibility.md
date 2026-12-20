## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1 (frozen contract in `phases/done/E1-performance-counts-and-the-stress-preset.md`: `js/main.js` runs fixed ticks through `advanceClock`, `mountApp` returns `update(world, stepMs, frameRate)`, and the readout shows `step` and `fps` counters).
**Scope:** give every control a visible focus indicator, start the simulation paused when `prefers-reduced-motion: reduce` matches through the existing paused state, extend `check.mjs` so every `button`, `select` and `input` in `index.html` carries visible text or an `aria-label`, and prove the page-level phone-width clauses of item 64 at 390 by 844: no horizontal scroll and no overlapping controls. E4 owns the panel-specific clauses of item 64 (control height and gaps, panel width, label and counter clipping). E2 does not restyle spacing, colors or groups.
**Gate level:** standard - a small accessibility and initial-state change in the browser frame loop and stylesheet, with no durable state, config or security seam; a headless check, the fast gate and the browser load gate at desktop and phone width bound the risk.
**Simplicity statement:** this phase reads the reduced-motion preference once at page load, adds one focus selector and one static accessible-name check. It adds no preference listener, no responsive breakpoint, no overflow masking, no panel layout rules and no docs pages. It deletes nothing; the existing `button:focus-visible` rule is extended in place and the existing paused state and Pause button carry the reduced-motion start.

**Current state (verified):**
- `js/main.js` - `let paused = false;` and `mountApp(document, { onReset() {...}, onTogglePause(nextPaused) {...} })`; no `matchMedia` call exists. `frame()` calls `advanceClock` only while `!paused`, then draws and calls `update(world, stepStats.stepMs, frameRate)`.
- `js/app.js` - `export function mountApp(document, hooks)` keeps a local `let paused = false;`, toggles it on the Pause button click, sets `pauseButton.textContent = paused ? "Play" : "Pause"` and `aria-pressed`, then calls `hooks.onTogglePause(paused)`. On mount it does not write the button state; `index.html` carries `Pause` and `aria-pressed="false"`.
- `index.html` - controls are `#pause-button` and `#reset-button`, both `<button>` elements with visible text; no `select` or `input` exists. The readout section, each panel group and the canvas carry an `aria-label`.
- `style.css` - `button:focus-visible { outline: 2px solid #a98ae0; outline-offset: 2px; }` covers only `button`. `.hud` is a wrapping flex row with `gap: 8px 16px` and `padding: 10px 14px`; `.readout` and `.panel-group` use `display: contents`; `.stage { flex: 1; min-height: 0; }` and `#scene { display: block; width: 100%; height: 100%; }`. Measured now at 390 by 844: `document.documentElement.scrollWidth` is 390 and `clientWidth` is 390, and no two control rectangles overlap. Measured with reduced motion emulated at 960 by 540: the simulation plays (tick advances, Pause button reads `Pause`, `aria-pressed` is `false`).
- `check.mjs` - a Node script ending in `console.log("ok")`; it reads no HTML file and imports only world, clock, cloth, bodies, events and rng modules.

**Read first (do not invent):**
- `docs/requirements.md` items 62, 63 and 64 (page-level clauses only; item 64 also maps to E4).
- `js/main.js`, `js/app.js`, `index.html`, `style.css`, `check.mjs` - signatures and markup above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/app.js`, `mountApp` - change signature `mountApp(document, hooks) -> mountApp(document, hooks, initialPaused)`. Inside, `let paused = initialPaused;` and add a local helper `renderPaused()` that sets `pauseButton.textContent = paused ? "Play" : "Pause"` and `pauseButton.setAttribute("aria-pressed", String(paused))`. Call `renderPaused()` once at mount, and in the click listener replace the two inline writes with `renderPaused()` after toggling `paused` and before `hooks.onTogglePause(paused)`. Keep the returned `update(world, stepMs, frameRate)` unchanged. Update the doc comment so its second sentence states that `initialPaused` starts the button in the paused state.
2. `js/main.js` - replace `let paused = false;` with `let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;` and pass `paused` as the third argument to `mountApp(document, { onReset() {...}, onTogglePause(nextPaused) {...} }, paused)`. Keep this as the only paused state; no listener and no second source of truth.
3. `style.css` - change only the focus selector from `button:focus-visible` to `button:focus-visible, select:focus-visible, input:focus-visible`. Keep the same `outline` and `outline-offset` declarations. Leave every other rule unchanged: the current stylesheet already holds the page-level phone-width clauses (no horizontal scroll, no overlapping controls at 390 by 844), so no breakpoint, width, position or overflow rule is added.
4. `check.mjs` - add a static accessible-name check over `index.html` at the end of the script before `console.log("ok")`:
   - Read the file with `readFileSync(new URL("./index.html", import.meta.url), "utf8")` from `node:fs`.
   - Match each `<button\b([^>]*)>([\s\S]*?)<\/button>`, `<select\b([^>]*)>[\s\S]*?<\/select>` and `<input\b([^>]*)>` element and record its attributes and, for a button, its inner HTML stripped of tags and trimmed.
   - A control has an accessible name when an `aria-label` attribute has non-empty text, or, for a button, its stripped inner text is non-empty. Throw an error that names the element tag and id when a matched control lacks a name. Throw when zero controls are matched so the check cannot pass on a broken pattern.
   - Use a small local helper for attribute and text extraction rather than new test functions; update the file header sentence to include accessible names.

**Callers / wiring to update:**
- `js/main.js` - the only caller of `mountApp`; pass the initial paused value as the third argument.
- `index.html` - no markup change; `#pause-button` keeps its starting `aria-pressed="false"`, which `mountApp` overwrites to `"true"` with the text `Play` when reduced motion starts the page paused.
- `check.mjs` - reads `index.html` from disk; it does not import `main.js` or `app.js`.

**Config / schema / migrations:**
- None. No configuration key, stored state, migration or saved record is added. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: `mountApp` takes `initialPaused` and renders the Pause button state through one helper.
- `js/main.js` - changed: starts `paused` from the reduced-motion media query and passes it to `mountApp`.
- `style.css` - changed: the `:focus-visible` outline selector covers `button`, `select` and `input`.
- `check.mjs` - changed: static check that every control in `index.html` has visible text or an `aria-label`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path; every asset path stays relative.
- Presentation rules apply by element selector (`button`, `select`, `input`), never by naming another part's control id.
- `js/clock.js` and `js/world.js` keep no DOM API; do not touch `js/world.js`.
- Do not add a live preference listener, a responsive breakpoint, `overflow-x: hidden`, fixed or absolute positioning, or panel height, gap and width rules; E4 owns the panel clauses and E5 owns color and spacing polish.
- No check asserts a duration or a frame rate. Do not add a new test function; extend `check.mjs`.
- Permanent comments never name a plan or a phase.
- Do not edit `docs/requirements.md`.

**Tests:**
- Changed: `check.mjs` (existing script, zero new test functions; one local extraction helper permitted): every `button`, `select` and `input` matched in `index.html` has visible text or an `aria-label`, and at least one control is matched. Maximum 3 new test functions under REPO-RULES §3a; this phase adds none.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load is required because `js/main.js`, `js/app.js` and `style.css` change. It runs at desktop 960 by 540 and phone 390 by 844 against the root served with `python3 serve.py --port 8912` under the `toy-physics-serve` lock, covering animation, zero console errors, the phone-width scroll and overlap clauses, reduced motion starting paused, and the focus outline on a tabbed control.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands and confirm they pass.
- Serve the root with `python3 serve.py --port 8912` while holding the `toy-physics-serve` lock and drive Playwright Chromium:
  1. Normal motion at 960 by 540: the page loads and the tick counter increases over 500 ms with zero console errors; inspect a screenshot.
  2. Normal motion at 390 by 844: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`, no two visible `button, select, input` bounding rectangles overlap with positive area, the tick counter increases, and there are zero console errors; inspect a screenshot.
  3. Reduced motion at 960 by 540 (`reducedMotion: "reduce"`): after 500 ms the tick counter still reads `0`, the Pause button reads `Play` and has `aria-pressed="true"`; click it and confirm the tick counter then increases and the button reads `Pause` with `aria-pressed="false"`; zero console errors.
  4. Focus: from page load press Tab and confirm `document.activeElement` is `#pause-button` with computed `outline-style: solid` and `outline-width: 2px`; Tab to `#reset-button` and confirm the same outline values.
- Stop only the server process started for this check, while holding the lock, then release `toy-physics-serve`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `mountApp` accepts `initialPaused`, renders the Pause button state on mount, and `js/main.js` starts `paused` from `matchMedia("(prefers-reduced-motion: reduce)").matches`.
- [ ] The `:focus-visible` rule in `style.css` covers `button`, `select` and `input`.
- [ ] `check.mjs` passes the accessible-name check over every control in `index.html`.
- [ ] Browser load gate passes at desktop and phone width: tick advances, zero console errors, no horizontal scroll and no overlapping controls at 390 by 844, reduced motion starts paused at tick 0, and the Tab focus outline is measured.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and browser load gate pass; no slow gate applies.
- [ ] No `docs/` page changes are required for this phase (`README.md` belongs to E3 and `docs/requirements.md` is unchanged).
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E2-responsive-layout-and-accessibility.md` (frozen contract only) and flip the `full-plan.md` status row to `done`; promote E4 and detail it in the same session.

**Exit:** the page holds at phone width with no horizontal scroll and no overlapping controls, every control has an accessible name and a visible focus indicator, and reduced motion starts the simulation paused at tick 0 with the Pause button showing `Play`.
