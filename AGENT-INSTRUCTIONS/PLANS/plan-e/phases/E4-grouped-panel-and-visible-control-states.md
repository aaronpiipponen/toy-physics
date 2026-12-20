## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E1 and E2. E1 froze `js/clock.js`, the readout counters and the frame loop. E2 added the focus outline on `button`, `select` and `input`, the reduced-motion paused start and the accessible-name check in `check.mjs`.
**Scope:** make the control panel a distinct region beside the canvas, turn the four `section.panel-group` elements into visibly labelled sections with separation between groups, make `[aria-pressed="true"]` visibly indicated on the control itself, size every control to at least 40 px tall with at least 8 px between controls, keep the panel within one quarter of the viewport width on desktop and one third on phone width, keep the canvas the largest visible area, and keep every label and counter at 12 px or larger, readable on one line, inside the one readout region at desktop and phone width. This phase owns the panel clauses of item 64 and item 65 and the visible presentation clauses of items 35 and 38. E2 owns the page-level phone-width hold; E5 owns the finished-presentation pass (item 71); E3 owns the README.
**Gate level:** standard - presentation and layout rules with no durable state, backend, config or migration; the fast gate and the browser load gate with measured layout values bound the risk.
**Simplicity statement:** this phase adds one panel layout and one set of state and size rules in `style.css`, visible group labels in `index.html` and a visible pressed state on the existing `aria-pressed` attribute. It adds no transitions or animation, no new control, no JavaScript behavior or state, no listener, no layout framework and no docs page. Unrelated controls added later by other plans pick up the same look through element selectors (`button`, `select`, `input`), the group selector `section.panel-group` and the state selector `[aria-pressed="true"]`; this phase does not name any future control. The panel is a plain flex column and the readout stacks its six counters; no responsive design beyond the one phone-width media query is needed.

**Current state (verified):**
- `index.html` - `header.hud` is the first child of `body` and holds `section.readout` (`aria-label="Readout"`, six `span.counter` elements, each `label <output id="counter-...">value</output>`) and four `section.panel-group` elements with `data-group` values `tools`, `toggles`, `scenarios` and `camera`, each carrying an `aria-label` with its capitalized name (`Tools`, `Toggles`, `Scenarios`, `Camera`) and no visible label element. `toggles` holds `#pause-button` (`Pause`, `aria-pressed="false"`), `scenarios` holds `#reset-button` (`Reset`), `tools` and `camera` are empty. `main.stage` with `canvas#scene` is the second child of `body`.
- `style.css` - `body` is `display: flex; flex-direction: column; height: 100%`. `.hud` is `display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px`. `.readout` and `.panel-group` are `display: contents`, so the counters and controls flow in the HUD row. `.counter` is `font-size: 15px`. `button` has `font: inherit; padding: 6px 14px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; cursor: pointer;`, so a button is about 31 px tall. `button:focus-visible, select:focus-visible, input:focus-visible` has `outline: 2px solid #a98ae0; outline-offset: 2px`. `.stage` is `flex: 1; min-height: 0` and `#scene` fills it. No rule styles `[aria-pressed="true"]`, `select`, `input` sizing, group labels or group separation.
- `js/app.js` - `mountApp(document, hooks, initiallyPaused = false)` sets `aria-pressed` to `String(paused)` and text `Play`/`Pause` through its local `showPaused()`. No change is needed in this phase.
- `js/main.js` - owns `let paused = matchMedia("(prefers-reduced-motion: reduce)").matches` and the frame loop. No change is needed in this phase.
- `check.mjs` - reads `index.html` with `node:fs` and checks every `button`, `select` and `input` has non-empty text or an `aria-label`; it does not read `style.css` and checks no layout. The two buttons pass by their text.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists yet. The palette in `style.css` (`#232434` background, `#2e3045` control fill, `#4a4c6b` border, `#ececf2` text, `#a98ae0` accent) is the reference for colors. The pressed fill `#5a1e9c` is a darker companion to the `#a98ae0` accent, chosen so the pressed control stands out from the `#2e3045` unpressed fill with clear contrast while staying in the same dark purple range.

**Read first (do not invent):**
- `docs/requirements.md` - items 35, 38, 64 and 65. Items 35 and 38: selected tool and each toggle's state visible on the control itself; a distinct labelled panel grouped into sections (tools, toggles, scenarios, camera) with visible separation and the canvas as the largest visible area at both widths. Item 64: no overlapping controls or horizontal scroll; controls at least 40 px tall with at least 8 px gaps; panel at most one quarter of the viewport width on desktop and one third on phone width; no label or counter clips or wraps at phone width. Item 65: counter and label text at least 12 px at both widths and counters in one fixed readout region.
- `index.html` - the exact markup above; all four `panel-group` sections and the readout.
- `style.css` - all 67 lines; the palette and the existing `button` and focus rules above.
- `js/app.js` - the `aria-pressed` and `Pause`/`Play` text wiring above; only to confirm the attribute this phase styles.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate, browser load gate, the `toy-physics-serve` lock and the `python3 serve.py --port 8912` server rule.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - the palette and the no-accepted-reference note above.

**Build plan:**
1. `index.html`, visible group labels - in each `section.panel-group`, replace the `aria-label="<Name>"` attribute with `aria-labelledby="group-<data-group>-label"` and insert as the first child an `<h2 class="group-label" id="group-<data-group>-label"><Name></h2>`. The four pairs are `group-tools-label` / `Tools`, `group-toggles-label` / `Toggles`, `group-scenarios-label` / `Scenarios` and `group-camera-label` / `Camera`. Keep every existing button, id and `output` unchanged and add no control. Leave `section.readout` with its `aria-label="Readout"` and its six `span.counter` elements unchanged.
2. `style.css`, panel and canvas layout - change `body` from `flex-direction: column` to `flex-direction: row`. Replace the `.hud` rule with a column sidebar: `display: flex; flex-direction: column; gap: 12px; flex: 0 0 25%; padding: 10px 12px; font-size: 13px;`. Give `.stage` `min-width: 0` beside its existing `flex: 1; min-height: 0`. This puts the panel beside the canvas, 320 px wide at a 1280 px viewport (one quarter) and 960 px for the canvas.
3. `style.css`, readout and groups - replace the shared `.readout, .panel-group { display: contents; }` rule. Make `.readout` a stacked region: `display: flex; flex-direction: column; gap: 4px; padding-bottom: 10px; border-bottom: 1px solid #4a4c6b;`. Make `.panel-group` a stacked section: `display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid #4a4c6b;`. Add `.group-label { margin: 0; font-size: 13px; font-weight: 600; color: #ececf2; white-space: nowrap; }`. Give `.counter` `font-size: 13px; white-space: nowrap;` (replacing its `font-size: 15px`). Keep `.counter output` as is. The 1 px borders, 12 px HUD gap and 8 px group gap visibly separate the readout and the four sections.
4. `style.css`, control size and pressed state - extend the `button` declaration block to the control element selectors `button, select, input` (keeping the values from the `button` rule) and add `min-height: 40px;` so every control is at least 40 px tall; keep the existing `button:focus-visible, select:focus-visible, input:focus-visible` outline values unchanged. Add one state rule `[aria-pressed="true"] { background: #5a1e9c; border-color: #a98ae0; color: #ececf2; }`. The pressed state changes the control's own fill from `#2e3045` to `#5a1e9c`, a darker companion to the `#a98ae0` accent chosen for clear contrast against the unpressed fill, and its border to `#a98ae0`; the Pause button is the one element that carries this fill. No other selector names a control id or `data-group`.
5. `style.css`, phone width - add one media query `@media (max-width: 600px)` with `.hud { flex: 0 0 33.333%; padding: 10px 6px; font-size: 12px; }` and `.counter, .group-label { font-size: 12px; }`. At a 390 px viewport the panel is 130 px wide (one third), the canvas 260 px, and the panel padding leaves 118 px for labels, counters and controls at the 12 px minimum, where the opening labels and counters fit on one line.
6. No docs page change. `docs/requirements.md` already states these items; `README.md` belongs to E3. `check.mjs` needs no new check; the existing accessible-name check still passes because the two buttons keep their text.

**Callers / wiring to update:**
- `index.html` - the four `section.panel-group` elements replace `aria-label` with `aria-labelledby` pointing at the new `h2.group-label`; no control, id or output changes.
- `style.css` - `body`, `.hud`, `.readout`, `.panel-group`, `.counter`, the control rule, one `[aria-pressed="true"]` rule and one `@media (max-width: 600px)` block.
- `index.html`, `style.css`, `js/app.js` and `js/main.js` are edited in parallel by other plans; those overlaps are resolved at merge.
- No JavaScript caller changes: `js/app.js` writes `aria-pressed` and the label text the new CSS rule styles.

**Config / schema / migrations:**
- None. No config key, stored state or migration is added, and no record is retained.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: each `section.panel-group` has a visible `h2.group-label` and an `aria-labelledby` pointing at it.
- `style.css` - changed: panel sidebar layout, readout and group separation, group label style, 40 px control height, `[aria-pressed="true"]` state rule and the phone-width width/font media query.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Presentation stays by selector: groups by `section.panel-group`, state by `[aria-pressed="true"]`, controls by `button`, `select`, `input`; never name another control's id or a `data-group` in CSS.
- Do not change the E1 clock, step timing, frame rate, counters or `check.mjs` checks. Do not change the E2 focus outline values, the reduced-motion paused start, `js/app.js`, `js/main.js` or any control behavior. Do not add transitions, animation, a control, a listener or docs (E5, E3).
- Keep the palette colors from `style.css` (`#232434`, `#2e3045`, `#4a4c6b`, `#ececf2`, `#a98ae0`) and the pressed fill `#5a1e9c`. Do not add another color. Do not lower counter or label text below 12 px.
- No new test functions (REPO-RULES §3a); no new test file.
- Permanent comments and headers follow the documentation style and never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. `check.mjs` already covers the accessible names; the two buttons keep their text. Zero new test functions, zero deleted.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load gate, because `index.html` and `style.css` change. Run it at desktop 1280 by 800 and phone 390 by 844 on port 8912 under the `toy-physics-serve` lock. Objective proof: `.hud` bounding rect width is at most 0.25 times viewport width at desktop and at most 1/3 at phone width; `#scene` bounding rect area is larger than `.hud` bounding rect area at both widths; every control bounding rect is at least 40 px tall and consecutive control rects in the panel do not overlap and have at least 8 px vertical gap; every `.counter` and `.group-label` computed `font-size` is at least 12 px, computed `white-space` is `nowrap` and `scrollWidth <= clientWidth` with no element rect outside the panel content box; `document.documentElement.scrollWidth === window.innerWidth` at both widths; with Pause showing `aria-pressed="true"` (reduced-motion load or a click), its computed background is `#5a1e9c` and border color `#a98ae0`, and while `aria-pressed="false"` its background is `#2e3045`; zero console errors and the counters advance. Save and state what a desktop and a phone screenshot show.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
1. Run `node check.mjs` and confirm it prints `ok`.
2. Run the fast gate: `node --check` once per `js/` file, `python3 -m py_compile serve.py` and `git diff --check`.
3. Under the `toy-physics-serve` lock, start `python3 serve.py --port 8912` from the plan-e worktree with its PID captured, and stop only that PID while holding the lock.
4. Open the page at 1280 by 800. Confirm zero console errors and moving counters. Measure and confirm the panel width is at most 320 px, the canvas area is larger than the panel area, each control is at least 40 px tall with at least 8 px gaps, each group label is visible above its group with separation, and each counter and label is at least 12 px on one line. Click Pause and confirm the button shows `Play`, `aria-pressed="true"`, background `#5a1e9c` and border `#a98ae0`, then click again and confirm the unpressed background `#2e3045`. Save a screenshot.
5. Open the page at 390 by 844. Confirm zero console errors, panel width at most 130 px, canvas area larger than panel area, no horizontal scroll (`scrollWidth === innerWidth`), controls at least 40 px tall and non-overlapping with at least 8 px gaps, and every counter and group label at least 12 px with no wrap, clip or overflow. Save a screenshot.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The panel is a distinct region beside the canvas; the readout and four `section.panel-group` sections carry visible labels and visible separation.
- [ ] The canvas is the largest visible area at desktop and phone width; the panel covers at most one quarter of the viewport width at desktop and one third at phone width.
- [ ] Every control is at least 40 px tall, controls do not overlap and have at least 8 px gaps; `[aria-pressed="true"]` visibly changes the control itself.
- [ ] Counter and group label text is at least 12 px at both widths, sits on one line in the one readout or section region, and neither clips nor wraps at phone width; no horizontal scroll at phone width.
- [ ] E1 counters, E2 focus outline values and reduced-motion paused start still pass; no control behavior changed.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions added; the receipt reports functions added and deleted.
- [ ] Fast phase gate and the browser load gate pass; no slow gate.
- [ ] No named `docs/` pages are stale or wrong; no docs change is required in this phase.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence compress this file into `phases/done/E4-grouped-panel-and-visible-control-states.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote and detail the next phase.

**Exit:** the panel is a distinct labelled region beside the canvas, grouped into visibly labelled sections with separation, controls are at least 40 px tall with at least 8 px gaps, pressed state shows on the control itself, the panel holds within one quarter desktop and one third phone width with the canvas larger, and every label and counter reads at 12 px or larger on one line without clipping or horizontal scroll.
