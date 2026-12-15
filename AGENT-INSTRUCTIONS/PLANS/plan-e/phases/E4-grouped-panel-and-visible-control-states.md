## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E2 (`phases/done/E2-responsive-layout-and-accessibility.md`) and E4r2 (`phases/done/E4r2-declare-pressed-state-on-the-paused-path.md`), which declared at the paused flag in `js/app.js` that the flag, the Pause label and `aria-pressed` change together. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md`.
**Scope:** the grouped-panel clauses of `docs/requirements.md` items 35, 38, 64 and 65. The control panel becomes one labelled region distinct from the canvas, its contents grouped into labelled sections with visible separation, every control at least 40px tall with at least 8px gaps, the panel no more than one quarter of the viewport width at desktop width and no more than one third at phone width, no label or counter clipping or wrapping at phone width, a control carrying `aria-pressed="true"` visibly indicated on the control itself, and counter and label text at least 12px with the counters in the one readout section. E2 already owns the page-level phone-width clauses of item 64 and the accessible name, focus and reduced-motion clauses of items 62 and 63.
**Gate level:** standard - a bounded presentation change to the page layout and control styling, with no durable state, config, security seam or simulation change. The fast gate and the browser load gate at desktop and phone width bound the risk.
**Simplicity statement:** this phase adds no control and no behaviour. It groups the controls and counters the page already has into labelled sections, lays the panel out as a side column, and styles every control and pressed state by element and attribute selector, so controls added by other parts of the playground take the same look without further rules. It does not add sections for tools, toggles, scenarios or camera controls, because no such control exists on this branch; the generic `section.panel-group` and element rules cover them when they arrive. It does not handle finished presentation polish (E5) or README prose (E3). Nothing is clipped or overflow-hidden to make a measurement pass; a counter that cannot fit is reported with its measurement.

**Current state (verified):**
- `index.html:10-19` - `header.hud` holds the six counter spans (`tick`, `step`, `fps`, `bodies`, `particles`, `constraints`) and the Pause and Reset buttons as direct children. No `section.panel-group` exists on this branch, and no control carries `aria-pressed`. The four groups named in `full-plan.md` (tools, toggles, scenarios, camera) arrive with other plans' controls at merge, so this phase styles by selector and groups only what exists.
- `style.css:12-26` - `body` is a column flex and `.hud` is a wrapping row across the top (gap `8px 16px`, padding `10px 14px`); the canvas stage takes the remaining height. `style.css:28-30` sets `.counter` at 15px. `style.css:36-44` is the one `button` rule (padding `6px 14px`, border `1px solid #4a4c6b`, radius `6px`, background `#2e3045`), the starting look every control converges on. `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md:1` records that no reference element is accepted yet and the starting elements sit pending acceptance, so this rule is convergence material, not an accepted reference. `style.css:46-51` carries the generalized `:focus-visible` rule from E2. No media query exists.
- `js/app.js:4` - `mountApp(document, hooks)` looks up the six counters and both buttons by id. Line 13 carries the E4r2 declaration that the paused flag, the Pause button label and its `aria-pressed` value change together. Line 14 starts `paused` from `hooks.initialPaused`, line 15 writes the `Play` label when paused, and the click listener at lines 16 to 20 flips `paused`, writes the label and calls `hooks.onTogglePause(paused)`. No code sets `aria-pressed` yet.
- `js/main.js:18-29` - reads `prefers-reduced-motion` once, passes `initialPaused`, and sizes the canvas from its bounding rect on load and resize, so a layout change needs no frame-loop change.
- `check.mjs:90-107` - the E2 accessible-name assertion scans opening `button`, `select` and `input` tags in `index.html`. Group sections and headings are not controls and do not affect it.
- `docs/requirements.md:49,52,84,85` - items 35, 38, 64 and 65 as scoped above. `README.md` names no layout, grouping or control-state behaviour, so nothing in it goes stale. `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` names no accepted reference element; the existing `button` rule in `style.css` is the pending-acceptance starting look for control appearance, recorded as such above.

**Read first (do not invent):**
- `index.html`, `style.css`, `js/app.js`, `js/main.js` and `check.mjs` - the signatures and rules above.
- `docs/requirements.md` items 35, 38, 64 and 65, and `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- `phases/done/E4r2-declare-pressed-state-on-the-paused-path.md` and `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md` - the declaration step 2 writes under, and the single `applyPaused` path the two site writes collapse into at the release merge. Neither branch restructures the other's markup: plan-d's `scenarios` group and sibling `#scenario-message` output stay on plan-d.

**Build plan:**
1. `index.html`, `header.hud` - add `aria-label="Playground controls"` to the header. Wrap the six counter spans, unchanged in class, ids and text, in `<section class="panel-group" data-group="readout" aria-label="Counters">` whose first child is `<h2 class="panel-group-label">Counters</h2>`. Wrap the Pause and Reset buttons, unchanged in id, type and text, in `<section class="panel-group" data-group="controls" aria-label="Simulation controls">` whose first child is `<h2 class="panel-group-label">Simulation</h2>`. No other markup changes. No section is created for a control kind that does not exist on this branch.
2. `js/app.js`, `mountApp` - directly after the initial `Play` label line (line 15), add `pauseButton.setAttribute("aria-pressed", String(paused));`, and inside the Pause click listener directly after `paused = !paused;` (line 17) add the same line. The E4r2 declaration comment at line 13 stays untouched above the flag line, so the attribute writes sit under the declared contract. Nothing else changes: the button text flip and `hooks.onTogglePause(paused)` stay as they are, and Reset never touches pressed state. At the release merge these two site writes collapse into plan-d's single `applyPaused` path per the shared design; no `applyPaused` helper is built in this phase.
3. `style.css`, `body` - change `flex-direction: column` to `flex-direction: row`, so the header is a side panel and `.stage` takes the remaining width.
4. `style.css`, `.hud` - replace the wrapping-row declarations with a column: `flex-direction: column`, `align-items: stretch`, `gap: 8px`, `width: 25vw`, `max-width: 240px`, `padding: 10px 14px`, `border-right: 1px solid #4a4c6b`, and `overflow-y: auto` so a panel taller than a short viewport scrolls inside its own region instead of pushing the canvas. Keep the existing padding values.
5. `style.css`, after `.hud` - add `.panel-group { display: flex; flex-direction: column; gap: 8px; }`, `.panel-group + .panel-group { margin-top: 8px; padding-top: 10px; border-top: 1px solid #4a4c6b; }` for visible separation between groups, and `.panel-group-label { margin: 0; font-size: 12px; font-weight: 600; color: #a3a4b8; }`. The label copies the counter text conventions at the 12px floor.
6. `style.css`, `.counter` - keep `font-size: 15px` and add `white-space: nowrap`, so a counter never wraps onto a second line inside the narrow panel.
7. `style.css`, after the `button` rule - add one element rule `button, select, input { font: inherit; min-height: 40px; }` so every control kind is at least 40px tall and inherits the page font. Add `[aria-pressed="true"] { background: #5a1e9c; border-color: #a98ae0; }` so a pressed control reads differently from an unpressed one on the control itself, by attribute selector for every element kind. The existing `button` colours, the `:focus-visible` rule from E2 and all counter ids stay untouched.
8. `style.css`, `.stage` - add `min-width: 0` beside the existing `flex: 1` and `min-height: 0`, so the canvas stage shrinks beside the panel instead of forcing the row wider than the viewport.
9. `style.css`, end of file - add `@media (max-width: 600px) { .hud { width: 33vw; padding: 10px 8px; } .counter { font-size: 12px; } }`. At 390px the panel is 33vw (about 129px) and the counters drop to the 12px floor; every other rule is unchanged at phone width.

**Callers / wiring to update:**
- `js/app.js` `mountApp` is the sole caller of `getElementById` for the counter and button ids; step 1 keeps every id, so no caller changes. `js/main.js` needs no change: it passes `initialPaused` and sizes the canvas from its rect, which the row layout supplies.
- `index.html`, `js/app.js` and `style.css` are edited in parallel by other parts of the playground; those overlaps are resolved at merge. Controls those parts add inside `header.hud` take the element, group and pressed-state rules above without further styling steps.

**Config / schema / migrations:**
- None. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: labelled panel region with the readout and controls group sections and visible group labels.
- `js/app.js` - changed: `aria-pressed` set on the Pause button at mount and on each toggle.
- `style.css` - changed: side-panel row layout, panel width fractions, group separation and labels, 40px control height, pressed-state rule, nowrap counters, phone-width media rule.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset, and no absolute asset path.
- No new control, tool, toggle, scenario or camera section for a control that does not exist on this branch, and no behaviour change: simulation, reset, pause toggling and reduced-motion start act exactly as after E2.
- No clipping, hidden overflow or text shrink below 12px to make a phone-width measurement pass. `.hud` scrolls vertically inside its own region only.
- Presentation applies by selector (`section.panel-group`, `[aria-pressed="true"]`, `button`/`select`/`input`), never by naming another part's control id.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test: `check.mjs` has no test functions, its E2 accessible-name assertion still covers every control after step 1, and the layout and pressed-state behaviour is proven by the browser measurements in the acceptance test, which a headless script cannot observe.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the page, a `js/` module and the stylesheet change. Desktop width 960 by 540 and phone width 390 by 844, under the `toy-physics-serve` lock, stopping only the server this session started, by its own PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock. At 960 by 540 and at 390 by 844, confirm the page loads with zero console errors and the counters move; measure and report: the `header.hud` element's bounding width is at most 25% of the viewport width at desktop width and at most 33% at phone width, and the `main.stage` element is wider than `header.hud` at both widths; every `button`, `select` and `input` bounding height is at least 40px, and the vertical gap between successive controls in a group is at least 8px; every counter and group label computes a font size of at least 12px, has no wrapped second line (its height stays within one line at its font size), and its bounding box lies within the panel's bounding box with nothing clipped; no two header controls or counters overlap; and `document.documentElement.scrollWidth` does not exceed the viewport width.
- Pressed-state proof at desktop width: load without reduced-motion emulation and confirm Pause computes no pressed background and carries `aria-pressed="false"`, then click Pause and confirm it carries `aria-pressed="true"` with background `rgb(90, 30, 156)` while Reset keeps `rgb(46, 48, 69)`; click again and confirm the pressed state clears. Reload with `prefers-reduced-motion: reduce` emulated and confirm the tick counter stays at `0`, the button reads `Play`, and it carries the pressed background from the start.
- Save one screenshot at 960 by 540 and one at 390 by 844 and state what each shows.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] The header is one labelled panel region distinct from the canvas, holding the counters in the readout section and Pause and Reset in the simulation section, each section with a visible label and visible separation between sections.
- [ ] Panel width is at most one quarter of the viewport at 960 by 540 and at most one third at 390 by 844, measured, with the canvas the wider area at both widths.
- [ ] Every control is at least 40px tall with at least 8px gaps, by element selector.
- [ ] No label or counter clips or wraps at phone width, measured; counter and label text is at least 12px at both widths.
- [ ] A control with `aria-pressed="true"` shows the pressed background on the control itself, proven for Pause in both toggle directions and on a reduced-motion start.
- [ ] Named tests pass and the browser load carries zero console errors at both widths, with screenshots at both widths.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** the page reads as a labelled side panel grouped into labelled sections beside a larger canvas, every control is full-size with a gap and a visible pressed state, counters hold their one readout section without wrapping, and the layout holds at phone width with no horizontal scroll and no overlap.
