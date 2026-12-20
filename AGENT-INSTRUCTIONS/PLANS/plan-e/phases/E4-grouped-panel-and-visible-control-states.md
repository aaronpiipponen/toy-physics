## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E2 (frozen contract in `phases/done/E2-responsive-layout-and-accessibility.md`: `mountApp(document, hooks, initialPaused)` renders the Pause button state, `:focus-visible` covers `button`, `select` and `input`, and `check.mjs` checks every control has an accessible name).
**Scope:** make `header.hud` a labelled control panel beside the canvas and give the starting panel its presentation: each `section.panel-group` and `section.readout` is a visible block with a visible label taken from its `aria-label`, groups have visible separation, controls are at least 40 px tall with at least 8 px gaps between them, `[aria-pressed="true"]` is visibly styled on the control itself, counter and label text is at least 12 px, the counters sit in the one readout region at the top of the panel, the panel covers at most one quarter of the viewport width at desktop width and one third at phone width, the canvas is the largest visible area at both widths, and no label or counter clips or wraps at 390 by 844. This phase owns the panel clauses of item 64, item 65, and the visible presentation clauses of items 35 and 38. It adds no controls, changes no JavaScript behavior and adds no docs page.
**Gate level:** standard - a stylesheet and attribute change with no JavaScript, durable state, config or security seam. The fast gate and the browser load gate measuring the panel at desktop and phone width bound the risk.
**Simplicity statement:** this phase changes the layout container from a column to a row, turns the existing readout and group sections into flex blocks with a visible `::before` label, and extends the existing button rule to `button, select, input`. It adds no new controls, no panel collapse or scroll behavior, no overflow hiding, no responsive breakpoint beyond the two width requirements, no new color or font, and deletes nothing.

**Current state (verified):**
- `index.html` - `header.hud` has no `aria-label` and contains `section.readout[aria-label="Readout"]` with six `span.counter` elements and four `section.panel-group` elements with `data-group` `tools`, `toggles`, `scenarios`, `camera` and `aria-label` `Tools`, `Toggles`, `Scenarios`, `Camera`. The only controls are `#pause-button` in `toggles` and `#reset-button` in `scenarios`; no `select` or `input` exists. `main.stage` holds `#scene`.
- `style.css` - `body` is `display: flex; flex-direction: column`. `.hud` is a wrapping flex row with `gap: 8px 16px` and `padding: 10px 14px`. `.readout, .panel-group` use `display: contents`, so neither label is visible. `.counter` is `font-size: 15px`. `button` has `padding: 6px 14px` and no `min-height`. No `[aria-pressed="true"]` rule exists. `.stage` is `flex: 1; min-height: 0` and `#scene` is `display: block; width: 100%; height: 100%`.
- `js/app.js` - `renderPaused()` sets `pauseButton.textContent` to `Play` or `Pause` and `aria-pressed` to `true` or `false`. The paused state is the only control state in the starting panel.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists. The starting `button` rule and panel use the page palette: text `#ececf2`, page background `#232434`, control and surface background `#2e3045`, border `#4a4c6b`, focus accent `#a98ae0`, `system-ui, sans-serif`, `6px` radius.

**Read first (do not invent):**
- `docs/requirements.md` items 35, 38, 64 (panel clauses) and 65 - the exact clauses this phase owns.
- `index.html` - `header.hud`, `section.readout`, the four `section.panel-group` elements and their `aria-label` values.
- `style.css` - current `body`, `.hud`, `.readout, .panel-group`, `.counter`, `button`, `:focus-visible`, `.stage` and `#scene` rules.
- `js/app.js` - `renderPaused()` and `mountApp(document, hooks, initialPaused)` write `aria-pressed` on the Pause button.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md` and `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Reference element:** no accepted reference element exists, so no new look is introduced. The panel and controls keep the starting `style.css` values named above and add no color, font family or radius.

**Build plan:**
1. `index.html`, `header.hud` - add `aria-label="Controls"` to the opening `<header class="hud">` tag. Change nothing else in the file.
2. `style.css`, `body` - change `flex-direction: column` to `flex-direction: row`, so `.hud` is a side panel beside `.stage`.
3. `style.css`, `.hud` - replace the rule's declarations with:
   `display: flex; flex-direction: column; flex: 0 0 25%; gap: 8px; padding: 10px 12px; background: #2e3045; border-right: 1px solid #4a4c6b;`
   Add below it `@media (max-width: 600px) { .hud { flex-basis: calc(100% / 3); } }`. This makes the panel border-box width exactly 25% of the viewport above 600 px and exactly one third up to 600 px, leaving the canvas the remaining 75% or two thirds.
4. `style.css`, `.readout` and `.panel-group` - replace `display: contents` with:
   `.readout, .panel-group { display: flex; flex-direction: column; gap: 8px; }`
   and add `.panel-group { padding-top: 8px; border-top: 1px solid #4a4c6b; }`. Each section becomes a block in the panel, and every group has a visible top border and 8 px space above it. The `.hud` gap of 8 px separates the readout and each group.
5. `style.css`, visible section labels - add:
   `.readout::before, .panel-group::before { content: attr(aria-label); font-size: 12px; line-height: 1.2; color: #ececf2; white-space: nowrap; }`
   Each section shows the text of its `aria-label` as a visible label without duplicating the text in `index.html`.
6. `style.css`, `.counter` - change `font-size: 15px` to `font-size: 12px` and add `white-space: nowrap;`. Every counter stays on one line at 12 px in the readout region.
7. `style.css`, control rule - change the selector `button` to `button, select, input` and add `min-height: 40px;` to the declarations. Keep the existing `font: inherit`, padding, border, radius, color, background and cursor declarations. This gives every control at least 40 px height.
8. `style.css`, pressed state - add above the `:focus-visible` rule:
   `[aria-pressed="true"] { background: #a98ae0; border-color: #a98ae0; color: #232434; }`
   The pressed state changes the control's own fill, border and text color using the existing focus accent.
9. `style.css`, `.stage` - add `min-width: 0;` to the existing `flex: 1; min-height: 0;` declarations so the stage takes the remaining width beside the panel and the canvas fills it.
10. No test file, JavaScript file or `docs/` file changes. `check.mjs` already checks control accessible names and needs no edit.

**Callers / wiring to update:**
- `index.html` - `header.hud` receives `aria-label="Controls"`; no control markup changes.
- `style.css` - the readout, group, counter and control selectors are the only stylesheet source for these elements; no other file assigns their styles.
- `js/app.js` - no change; its `renderPaused()` writes `aria-pressed` that the `[aria-pressed="true"]` selector styles.

**Config / schema / migrations:**
- None. No configuration key, stored state, migration or saved record is added. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: `header.hud` carries `aria-label="Controls"` so the panel is a labelled region.
- `style.css` - changed: side panel layout, visible section labels, 12 px non-wrapping counters, 40 px controls, pressed control state and the stage's remaining width.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path; every asset path stays relative.
- Presentation rules apply by selector: groups by `section.panel-group`, readout by `section.readout`, state by `[aria-pressed="true"]`, controls by `button`, `select` and `input`. Never name `#pause-button`, `#reset-button` or another control id in CSS.
- Keep the existing palette, font family and radius; add no new color, font or `@media` rule except the one `max-width: 600px` panel width override.
- Do not add controls, panel collapse, scrolling panels, `overflow: hidden` or `overflow-x: hidden`, fixed or absolute positioning, or clip rules. Layout must meet the measurements through widths and sizes.
- Do not change `js/app.js`, `js/main.js`, `js/clock.js` or `js/world.js`; the paused and pressed state contract is unchanged.
- Do not edit `docs/requirements.md`; no `docs/` page or `README.md` is created or updated in this phase.
- No new test function and no timing assertion. Do not add a stylesheet text assertion to `check.mjs`.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. No new test function is justified; the browser load gate objectively measures the layout, label visibility, control heights and gaps, text sizes and pressed state. Existing `check.mjs` remains unchanged and must pass.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load is required because `style.css` and `index.html` change. Serve the root with `python3 serve.py --port 8912` under the `toy-physics-serve` lock and drive Playwright Chromium at 960 by 540 and 390 by 844, measuring the items in the acceptance test and inspecting a screenshot at each width.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands and confirm they pass.
- Serve the root with `python3 serve.py --port 8912` while holding the `toy-physics-serve` lock and drive Playwright Chromium:
  1. Desktop 960 by 540, normal motion: the tick counter increases over 500 ms with zero console errors. Measure `header.hud` and the canvas: the panel bounding rectangle width is at most 240 px (one quarter of 960), the stage and panel rectangles do not overlap, and the canvas rectangle area is larger than the panel rectangle area. Confirm the panel computed background color differs from the body background and its right border is 1 px solid. For each `section.panel-group` and `section.readout`, its computed `::before` content is its `aria-label` text with font size at least 12 px and the label is visible. Each group has a solid 1 px top border and the gap between adjacent group rectangles is at least 8 px.
  2. Desktop controls and text: every `button`, `select` and `input` rectangle height is at least 40 px; adjacent control rectangles do not overlap and have at least 8 px between them; each group's computed row gap is 8 px. Every `.counter` computed font size is at least 12 px. With the Pause button at `aria-pressed="false"`, record its computed background color and border color, click it, confirm `aria-pressed="true"` and text `Play`, and confirm both computed colors differ from the recorded values; click it again to resume and confirm the tick increases.
  3. Phone 390 by 844, normal motion: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. The panel bounding rectangle width is at most 130 px (one third of 390), panel and stage do not overlap, and the canvas rectangle area is larger than the panel rectangle area. Every control rectangle height is at least 40 px and adjacent controls have at least 8 px between them. Every `.counter` and every section `::before` label has computed font size at least 12 px, stays on one line with `white-space: nowrap`, and fits within its section and the panel with no horizontal overflow (`scrollWidth <= clientWidth` and right edge at or left of the panel's right edge). The tick counter increases and there are zero console errors.
  4. Inspect screenshots at both widths: the panel is visibly distinct from the canvas, each section label is readable, the four groups are visibly separated, counters are all in the readout region at the top of the panel, and no text clips or wraps.
- Stop only the server process started for this check, while holding the lock, then release `toy-physics-serve`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `header.hud` carries `aria-label="Controls"`; `body` lays out row-wise; `.hud` is 25% width above 600 px and `calc(100% / 3)` at 600 px and below; `.stage` has `flex: 1; min-width: 0; min-height: 0;`.
- [ ] `section.readout` and `section.panel-group` are visible flex columns with visible `::before` labels from `aria-label`, group top border and 8 px gaps.
- [ ] `.counter` and section label text is at least 12 px and counters do not wrap; `button, select, input` has `min-height: 40px`; `[aria-pressed="true"]` changes background, border and text color on the control.
- [ ] Browser load gate passes at desktop and phone width with the panel width, canvas area, control height and gap, label and counter fit, pressed state and zero console error measurements recorded; screenshots inspected.
- [ ] Test budget respected (REPO-RULES §3a); zero test functions added or deleted; receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and browser load gate pass; no slow gate applies.
- [ ] No `docs/` page changes are required for this phase (`README.md` belongs to E3 and `docs/requirements.md` is unchanged).
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E4-grouped-panel-and-visible-control-states.md` (frozen contract only) and flip the `full-plan.md` status row to `done`; promote E5 and detail it in the same session.

**Exit:** the panel is one labelled region beside the canvas, grouped into four labelled sections with visible separation, the canvas is the largest visible area at desktop and phone width, controls are at least 40 px tall with at least 8 px gaps, `aria-pressed="true"` is visible on the control, counter and label text is at least 12 px, and labels and counters neither clip nor wrap at 390 by 844.
