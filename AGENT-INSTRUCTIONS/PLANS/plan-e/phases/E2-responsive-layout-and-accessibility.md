## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1.
**Scope:** give every control an accessible name and a visible focus indicator, with a headless check in `check.mjs` that every `button`, `select` and `input` in `index.html` has text or an `aria-label`; make `matchMedia("(prefers-reduced-motion: reduce)")` start the page paused on the built opening preset, with the Pause button showing the same paused state; and prove that every control shows its focus indicator at desktop and phone width and that at phone width the page has no horizontal scroll and no overlapping controls outside the grouped panel (items 62, 63 and the page-level clauses of item 64). Panel grouping, control height and gaps, panel width, and label and counter clipping belong to E4.
**Gate level:** standard - user-visible accessibility and startup behavior with no durable state, config or migration; the targeted headless check plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles accessible names, visible focus, the reduced-motion starting paused state and the page-level phone-width hold. It adds no motion transitions, no listener for later media-query changes, no panel grouping, control sizing or mobile panel layout (E4), no presentation pass (E5), no docs (E3) and no layout framework. The starting `.hud` flex-wrap flow and `.stage` flex layout hold at phone width, so no new layout rule is added. No second paused flag is introduced: the reduced-motion start uses the existing paused state shared by `js/app.js` and `js/main.js`.

**Current state (verified):**
- `index.html` - two controls exist: `#pause-button` (text `Pause`) in `section.panel-group[data-group="toggles"]` and `#reset-button` (text `Reset`) in `section.panel-group[data-group="scenarios"]`. Both have text, so both already have an accessible name. No `select` or `input` exists in the page. `section.readout` holds the six counters `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles` and `counter-constraints`. `canvas#scene` carries `aria-label="Physics playground canvas"`.
- `style.css` - `.hud` is `display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px`, `.readout` and `.panel-group` are `display: contents`, `.stage` is `flex: 1; min-height: 0`, and `#scene` fills it. `button:focus-visible` has `outline: 2px solid #a98ae0; outline-offset: 2px`. No rule covers `select` or `input`. At 1280 by 800 and at 390 by 844 the document scroll width equals the viewport width and the two buttons' bounding rects do not overlap.
- `js/app.js` - `mountApp(document, hooks)` keeps `let paused = false`, toggles it on Pause click, sets `pauseButton.textContent` to `Play` when paused and `Pause` otherwise, sets `aria-pressed` to the same boolean string, calls `hooks.onTogglePause(paused)`, wires Reset to `hooks.onReset()`, and returns `update(world, stepMs, frameRate)`.
- `js/main.js` - `let paused = false;` is the frame loop's paused flag and `mountApp` receives `onReset` and `onTogglePause` that writes it. The page runs while frames advance even with `prefers-reduced-motion: reduce`, and the tick counter advances.
- `check.mjs` - one Node script run by `node check.mjs`; it imports only DOM-free modules and does not read `index.html`. It ends with `console.log("ok")`.

**Read first (do not invent):**
- `docs/requirements.md` - items 62, 63 and 64. E2 owns item 62, item 63 and the page-level clauses of item 64 (no horizontal scroll, no overlapping controls outside the grouped panel); E4 owns the panel, control size, panel width and clipping clauses.
- `index.html` - the two buttons, `section.readout`, the `panel-group` sections and the canvas label above.
- `style.css` - `.hud`, `.readout`, `.panel-group`, `.stage`, `#scene` and the `button:focus-visible` rule above.
- `js/app.js` - `mountApp(document, hooks)` and its local paused state above.
- `js/main.js` - `let paused`, the `mountApp` call and `advanceClock` call inside `frame`.
- `check.mjs` - the script layout and `console.log("ok")` at the end.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate, browser load gate and its `toy-physics-serve` lock and port rules.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no reference element is accepted yet. The existing `button:focus-visible` rule and the Pause button's existing paused display are the references to reuse.

**Build plan:**
1. `style.css`, focus indicator - extend the existing `button:focus-visible` selector to `button:focus-visible, select:focus-visible, input:focus-visible`, keeping the same `outline: 2px solid #a98ae0; outline-offset: 2px` declarations. Do not add a second focus rule or change the existing values. This gives the two buttons their existing outline and keeps the same rule ready for any `select` or `input` other changes add.
2. `js/app.js`, `mountApp` signature - change `mountApp(document, hooks)` to `mountApp(document, hooks, initiallyPaused = false)`. Initialize `let paused = initiallyPaused;`. Move the two Pause display assignments (text `Play` when paused and `Pause` otherwise, and `aria-pressed` set to `String(paused)`) into one local function, call it once at mount so the button matches the starting paused state, and call it from the click handler after toggling before `hooks.onTogglePause(paused)`. Keep the returned `update(world, stepMs, frameRate)` unchanged. Keep the `mountApp` doc comment accurate, including that the third argument sets the initial paused state shown on the Pause button.
3. `js/main.js`, initial paused state - replace `let paused = false;` with `let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;`, and pass `paused` as the third argument to `mountApp`. The frame loop already skips `advanceClock` while `paused`, so no tick advances until the user clicks the button, and clicking still goes through `hooks.onTogglePause(paused)`. Do not add a media-query change listener.
4. `check.mjs`, accessible-name check - import `readFileSync` from `node:fs`, read `index.html` through `new URL("./index.html", import.meta.url)`, and inspect every `button`, `select` and `input` element in that HTML. Throw an `Error` naming the element when it carries neither a non-empty `aria-label` attribute nor non-empty text content. For a `button` or `select`, the element's text (markup stripped, whitespace trimmed) counts. For an `input`, which has no text content, require a non-empty `aria-label`. The current `Pause` and `Reset` buttons pass by their text. Add this inline in the existing script before `console.log("ok")`, adding no test function.
5. No docs page change. `docs/requirements.md` already states items 62 to 64; `README.md` belongs to E3.

**Callers / wiring to update:**
- `js/app.js` - `mountApp(document, hooks)` becomes `mountApp(document, hooks, initiallyPaused = false)`; the only caller is `js/main.js`.
- `js/main.js` - the `mountApp(document, { onReset, onTogglePause })` call passes the initial `paused` value as the third argument.
- `style.css` - the `button:focus-visible` selector at line 51 extends to `button`, `select` and `input`; no HTML edit is needed because the existing controls have text.
- `js/app.js`, `js/main.js` and `style.css` are edited in parallel by other plans; those overlaps are resolved at merge.

**Config / schema / migrations:**
- None. No config key, stored state or migration is added, and no record is retained.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: the `focus-visible` rule covers `button`, `select` and `input`.
- `js/app.js` - changed: `mountApp` takes an initial paused state and shows it on the Pause button.
- `js/main.js` - changed: the starting paused state comes from `prefers-reduced-motion`.
- `check.mjs` - changed: every `button`, `select` and `input` in `index.html` has text or an `aria-label`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- `js/clock.js` and every other DOM-free module stay DOM-free. `matchMedia` lives only in `js/main.js`, and `check.mjs` uses `node:fs`, not browser DOM.
- Presentation stays by selector (`button`, `select`, `input`), never by naming another control's id or `data-group`.
- Do not change the E1 clock, step timing, frame rate or counters. Do not add a second paused flag or change what a Pause click does. Do not add panel grouping, control sizing, panel width rules, transitions, a media-query change listener or docs (E4, E5, E3).
- No new test functions (REPO-RULES §3a); extend the one `check.mjs` script only.
- Permanent comments and headers follow the documentation style and never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` - inline accessible-name check: every `button`, `select` and `input` in `index.html` has non-empty text or an `aria-label`. Zero new test functions; the script is extended in place.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load gate, because `style.css`, `js/app.js` and `js/main.js` change. Run it at desktop width 1280 by 800 and phone width 390 by 844 on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock. Objective proof for the changed presentation: computed focus outline `2px solid #a98ae0` with `2px` offset on Pause and Reset at both widths; `document.documentElement.scrollWidth === window.innerWidth` and no overlapping control bounding rects at phone width; with `prefers-reduced-motion: reduce` at load, Pause reads `Play` with `aria-pressed="true"` and `counter-tick` stays at `0`, then clicking it reads `Pause` with `aria-pressed="false"` and the tick advances. Save and state what a desktop and a phone screenshot show.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
1. Run `node check.mjs` and confirm it prints `ok`.
2. Run the fast gate: `node --check` once per `js/` file, `python3 -m py_compile serve.py` and `git diff --check`.
3. Under the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-e worktree with its PID captured, and stop only that PID while holding the lock.
4. Open the page at 1280 by 800. Confirm zero console errors, the tick and step/fps counters advance, and pressing Tab shows the `2px solid #a98ae0` outline with `2px` offset on Pause and Reset. Confirm reduced-motion emulation at load shows `Play`, `aria-pressed="true"` and a tick counter holding at `0`, and clicking the button shows `Pause`, `aria-pressed="false"` and an advancing tick. Save a screenshot.
5. Open the page at 390 by 844. Confirm `document.documentElement.scrollWidth === window.innerWidth`, the Pause and Reset bounding rects do not overlap, pressing Tab shows the same focus outline on Pause and Reset, and there are zero console errors. Save a screenshot.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `button`, `select` and `input` share the `button:focus-visible` outline values.
- [ ] `prefers-reduced-motion: reduce` starts the page paused on the built opening preset, and the Pause button shows `Play` and `aria-pressed="true"`.
- [ ] `check.mjs` verifies every `button`, `select` and `input` in `index.html` has non-empty text or an `aria-label`.
- [ ] At 390 by 844 there is no horizontal scroll and no overlapping controls; visible focus shows on every control at desktop and phone width.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions added; the receipt reports functions added and deleted.
- [ ] Fast phase gate and the browser load gate pass; no slow gate.
- [ ] No named `docs/` pages are stale or wrong; no docs change is required in this phase.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence compress this file into `phases/done/E2-responsive-layout-and-accessibility.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote and detail the next phase.

**Exit:** every control carries an accessible name and a visible focus indicator, `prefers-reduced-motion` starts the simulation paused with the Pause button in the matching state, and the page holds at phone width with no horizontal scroll or overlapping controls.
