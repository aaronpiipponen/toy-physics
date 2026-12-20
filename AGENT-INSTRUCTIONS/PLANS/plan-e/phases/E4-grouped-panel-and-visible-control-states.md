## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E2 (done) and E1 (done).
**Scope:** the control panel becomes one labelled region distinct from the canvas, holding the fixed readout and four labelled sections (`tools`, `toggles`, `scenarios`, `camera`) with visible labels and visible separation between sections. Controls are at least 40 px tall with at least 8 px gaps, the panel covers no more than one quarter of the viewport width on desktop and one third on phone width, the canvas is the largest visible area at both widths, labels and counters are at least 12 px and do not clip or wrap at phone width, and a control with `aria-pressed="true"` shows a visibly different state on the control itself. E4 owns the panel clauses of item 64, item 65, and the visible presentation clauses of items 35 and 38. E2 owns the page-level phone-width clauses and the accessible-name and focus checks. E5 owns finished presentation and final screenshots.
**Gate level:** standard - user-visible layout, styles and pressed-state presentation; no durable state, config or security seam. The fast gate and the browser load at desktop and phone width prove the layout numerically.
**Simplicity statement:** this phase changes `index.html` structure and `style.css` rules only. It adds no controls, no tools, no toggles, no keyboard or camera behavior, no JavaScript layout measurement, no resize listener and no second paused path. The panel stacks controls in one column and scrolls vertically inside itself when its content exceeds the viewport. It deletes the `.hud` row-layout rule and the `display: contents` group flattening because the panel must be a distinct region from the canvas. The one existing look extended is a pressed control fill: `[aria-pressed="true"]` uses the page palette's accent fill and accent border because item 35 requires an on/off state visible on the control itself.

**Current state (verified):**
- `index.html` - `header.hud` wraps `section.readout` (`aria-label="Readout"`) with the tick, step, fps, bodies, particles and constraints counters, then four `section.panel-group` elements with `data-group` values `tools` (empty), `toggles` (button `#pause-button`, text `Pause`, `aria-pressed="false"`), `scenarios` (button `#reset-button`, text `Reset`) and `camera` (empty), each with an `aria-label`. `main.stage` holds `canvas#scene` with `aria-label`. Controls are the two buttons only; no `select` or `input` exists.
- `style.css` - `html, body` are `height: 100%; margin: 0;`; `body` is a flex column. `.hud` is a wrapping flex row with `gap: 8px 16px; padding: 10px 14px;`. `.readout` and `.panel-group` use `display: contents`. `.counter` is 15px. `button` sets `font: inherit`, `padding: 6px 14px`, a 1px `#4a4c6b` border, `border-radius: 6px`, `#ececf2` text on `#2e3045`, and `cursor: pointer`; no minimum height or gap rule exists. `button:focus-visible, select:focus-visible, input:focus-visible` draws `2px solid #a98ae0` with `outline-offset: 2px`. `.stage` is `flex: 1; min-height: 0;` and `#scene` is `display: block; width: 100%; height: 100%`. No rule sets `[aria-pressed="true"]` styling.
- `js/app.js` - line 1 header is `// HUD counters and Pause and Reset button wiring. An on toggle or a selected tool carries aria-pressed="true".` `mountApp(document, hooks)` finds the counters and Pause and Reset buttons by id, applies paused state through its local paused-state path, and returns `update(world, stepMs, fpsRate)`.
- `js/main.js` - finds `#scene`, calls `mountApp(document, hooks)`, sizes the canvas from `getBoundingClientRect()`, and draws and updates each frame. No panel selector is used.
- `check.mjs` - reads `index.html` and checks that every `<button>`, `<select>` and `<input>` has a non-empty `aria-label` or, for a `<button>`, non-empty text content, and that at least one control exists.
- `docs/requirements.md` - items 35 and 38 state the visible control state and the labelled grouped panel; item 64 states the phone-width clauses and panel width limits; item 65 states the 12 px text minimum and the fixed readout region.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; the starting page elements sit pending the user's acceptance.

**Read first (do not invent):**
- `docs/requirements.md` - items 35, 38, 64 and 65.
- `index.html` - the panel wrapper, readout, four `section.panel-group` elements and their labels.
- `style.css` - the body, `.hud`, `.readout`, `.panel-group`, `.counter`, `button`, focus-visible, `.stage` and `#scene` rules.
- `js/app.js` - the line 1 header and `mountApp(document, hooks)`; `js/main.js` - canvas sizing and frame loop; `check.mjs` - the control-name check over `index.html`.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - the binding design rules (presentation by selector, shared-file overlap) and the E4 seam list.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json`.

**Build plan:**
1. `index.html` - replace the `<header class="hud">...</header>` panel wrapper with `<section class="panel" aria-label="Controls">...</section>`; keep its children in the same order (`section.readout` then the four `section.panel-group` elements). Inside each `section.panel-group`, add a first child `<span class="panel-label" aria-hidden="true">...</span>` with the text `Tools`, `Toggles`, `Scenarios` and `Camera`, matching that section's existing `aria-label`. Keep each section's `data-group` and `aria-label` unchanged. Do not change `section.readout`, any counter, any button attribute, `main.stage`, `canvas#scene` or the script tag.
2. `style.css` - change `body`'s flex direction from column to row, so the panel sits beside the canvas stage.
3. `style.css` - replace the `.hud` rule with the panel rule: `.panel { flex: 0 0 24%; display: flex; flex-direction: column; gap: 12px; padding: 10px 12px; border-right: 1px solid #4a4c6b; overflow-y: auto; }`. Add a phone-width rule `@media (max-width: 600px) { .panel { flex-basis: 33%; padding: 8px 6px; } }`. The 24% desktop and 33% phone bases keep the panel inside the one-quarter and one-third viewport-width limits with `box-sizing: border-box`.
4. `style.css` - replace the `.readout, .panel-group { display: contents; }` rule with: `.readout { display: flex; flex-direction: column; gap: 4px; }`; `.panel-group { display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid #4a4c6b; }`; `.panel-label { font-size: 13px; color: #a3a4b8; white-space: nowrap; }`. Add `white-space: nowrap;` to the existing `.counter` rule and keep its `font-size: 15px;` and tabular-nums output rule.
5. `style.css` - extend the existing `button` rule selector to `button, select, input` and add `min-height: 40px;` and `max-width: 100%;` to that rule; keep its other declarations unchanged. Add a pressed-state rule `[aria-pressed="true"] { background: #5a1e9c; border-color: #a98ae0; }` after the control rule. Keep the focus-visible rule's selector, `2px solid #a98ae0` outline and `outline-offset: 2px` unchanged.
6. `style.css` - add `min-width: 0;` to the `.stage` rule beside `flex: 1; min-height: 0;` so the canvas shrinks to the remaining width instead of forcing horizontal scroll. Keep `#scene` unchanged.
7. `js/app.js` - replace the line 1 header with `// HUD counters and Pause and Reset button wiring.` (the E2 carry-over, since `index.html` carries no toggle or tool control). Change no code below it.
8. `check.mjs` - no edit; the control-name check continues to find Pause and Reset and ignores the label spans and panel wrapper.
9. `docs/` - no page changes. `README.md` belongs to E3, `docs/requirements.md` already states items 35, 38, 64 and 65, and item 68 is checked after the final merge.

**Callers / wiring to update:**
- `index.html` ids `counter-*`, `pause-button`, `reset-button` and `scene` stay unchanged, so `js/app.js:10-17` and `js/main.js:7` find the same elements. `js/app.js` changes only its line 1 header.
- `js/main.js:10-14` sizes the canvas from `getBoundingClientRect()`; the new row layout and `.stage { min-width: 0 }` make that box the remaining width beside the panel. No `js/main.js` edit.
- `check.mjs:117-133` scans `index.html` for `<button>`, `<select>` and `<input>`; the added spans and section wrapper are not controls. No `check.mjs` edit.
- `index.html` is shared with the interaction and scenarios plans. E4 edits the panel wrapper and group label spans; merge overlaps resolve at merge. `style.css` has no other plan owner.

**Config / schema / migrations:**
- None. Panel width, layout and pressed state are CSS rules derived from the viewport and `aria-pressed`; no record is retained, saved or stored.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: panel wrapper becomes a labelled `section.panel` region and each `section.panel-group` gains a visible label span.
- `style.css` - changed: row layout, panel width limits, labelled group separation, 40 px controls with 8 px gaps, 13 px labels, nowrap counters, pressed-state fill and border, and stage minimum width.
- `js/app.js` - changed: line 1 header comment only.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Address presentation by selector only: groups by `section.panel-group`, labels by `.panel-label`, state by `[aria-pressed="true"]`, controls by element (`button`, `select`, `input`). Never name another part's control id or class in `style.css`.
- Keep controls at least 40 px tall with at least 8 px gaps, panel width at most one quarter of the viewport on desktop and one third on phone width, and the canvas larger than the panel at both widths. Do not add a fixed pixel panel width or remove the `min-width: 0` stage rule.
- Keep counter and label text at least 12 px and non-wrapping at phone width. Do not shrink `.counter` below 15 px or `.panel-label` below 13 px, and do not add overflow-hidden clipping to hide wrapped or clipped text.
- Keep one paused path: do not change `js/app.js` code, `js/main.js`, `js/clock.js`, the Pause button attributes or `hooks.onTogglePause`. Do not add a second paused flag, listener or preference, or a JavaScript layout measurement or resize listener.
- Do not add controls, tools, toggles, scenarios, camera, keyboard behavior or click handlers. Tools and camera sections stay empty until other work fills them; do not invent placeholder controls.
- Keep the accessible name check passing: Pause and Reset keep their non-empty text content, and the panel and sections keep visible and accessible labels. Do not add an accepted reference entry to `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.
- Add no new test function (REPO-RULES §3a). No check asserts a duration or a frame rate.
- No build step, backend, dependency, external asset or absolute path. Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. Existing `check.mjs` stays unchanged and passes with the edited `index.html`; this phase adds zero test functions and deletes none. Layout, control size, gaps, width limits and pressed-state color are proved by the browser-load gate, not by a new headless test.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html` and `style.css` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server PID captured. Cover desktop 1280 by 800, phone 390 by 844 and reduced-motion emulation, measure the layout and press-state values in the acceptance test below, save and inspect screenshots at both widths, stop only the server started for this check with its captured PID, confirm the port no longer listens and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run `node check.mjs` and confirm it prints `ok` and exits 0.
- 2. Serve the root on the `base_url` port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, starting `serve.py` with its own captured PID. Open the page at 1280 by 800 and at 390 by 844. Confirm zero console errors, the tick counter advances, and save and inspect a screenshot at each width.
- 3. At both widths, confirm the panel region: `document.querySelector("section.panel")` has accessible name `Controls`, its bounding box does not overlap the `main.stage` or `canvas` box, the canvas box area is larger than the panel box area, and the panel box width divided by `window.innerWidth` is at most 0.25 at 1280 and at most one third at 390.
- 4. At both widths, confirm every visible control in the panel (`button, select, input`) has a bounding-box height of at least 40 px, no two controls overlap, no control overlaps the canvas, and the vertical gap between the Pause and Reset control boxes is at least 8 px. Confirm the four `section.panel-group` elements appear in the order `tools`, `toggles`, `scenarios`, `camera`, each has a visible `.panel-label` with a non-zero bounding box, and each section has a top border of at least 1 px separating it from the section above.
- 5. At 390 by 844, confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth`, the panel has `scrollWidth <= clientWidth`, and every `.counter` and `.panel-label` has computed `white-space: nowrap`, `scrollWidth <= clientWidth`, and a bounding-box height no more than 1.6 times its computed font size, so no counter or label wraps or clips.
- 6. With `prefers-reduced-motion: reduce` emulated at either width, load the page and confirm Pause starts with `aria-pressed="true"` and its computed background color is the pressed fill `rgb(90, 30, 156)` with border color `rgb(169, 138, 224)`, visibly different from Reset's unpressed background `rgb(46, 48, 69)`. Activate Pause to resume and confirm `aria-pressed="false"` and the unpressed background returns.
- 7. Tab to Pause and Reset at both widths and confirm each keeps a `solid` `2px` `rgb(169, 138, 224)` focus outline; the accessible names remain their visible text.
- 8. Stop only the server started for this check with its captured PID, confirm the port no longer listens and release the `toy-physics-serve` lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `index.html` has one `section.panel` region named `Controls` distinct from the canvas, holding the readout and the four `section.panel-group` sections in order `tools`, `toggles`, `scenarios`, `camera`, each with a visible label and visible separation.
- [ ] Panel width is at most one quarter of the viewport at desktop width and at most one third at phone width; the canvas is larger than the panel at both widths.
- [ ] Every control is at least 40 px tall with at least 8 px gaps; counter and label text is at least 12 px; labels and counters do not clip or wrap at 390 by 844.
- [ ] `[aria-pressed="true"]` visibly changes the control's own background and border at both widths.
- [ ] Focus outline and accessible names still pass; `check.mjs` passes unchanged.
- [ ] Named tests pass. Test budget respected (REPO-RULES §3a); the receipt reports zero functions added and zero deleted.
- [ ] Fast phase gate and browser-load conditional gate pass with the server stopped and the lock released. No slow gate.
- [ ] No docs page is named for this phase. `README.md` and `docs/requirements.md` remain accurate and neither names a plan.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E4-grouped-panel-and-visible-control-states.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase, which stays `ready` and has no phase document.

**Exit:** the page shows one labelled panel distinct from the canvas, its four labelled sections separated, controls at least 40 px tall with 8 px gaps inside panel-width limits, readable non-wrapping counters and labels at phone width, and a visibly pressed control state; the canvas remains the largest visible area at desktop and phone width.
