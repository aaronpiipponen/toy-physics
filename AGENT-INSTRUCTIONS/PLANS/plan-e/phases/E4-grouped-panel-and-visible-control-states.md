## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E2 (completed): the visible focus outline on `button`, `select` and `input`, the accessible-name check over `index.html` controls, and the Pause button state written by `mountApp` from `hooks.initialPaused`.
**Scope:** make the page's control panel a labelled region distinct from the canvas, with its starting sections (`readout`, `tools`, `toggles`, `scenarios`, `camera`) shown as visibly separated and labelled groups; give every control (`button`, `select`, `input`) at least 40 px height with at least 8 px gaps; cap the panel at one quarter of the viewport width on desktop and one third on phone width; keep the canvas the largest visible area at both widths; keep each counter and group label at least 12 px and unclipped and unwrapped at phone width with the counters inside the one fixed `section.readout` region; and indicate `[aria-pressed="true"]` visibly on the control itself. E4 owns the panel and control-size clauses of item 64 and item 65 and the visible presentation clauses of items 35 and 38.
**Gate level:** standard - layout, control sizing and selector-driven state presentation with no durable state, config or security seam; the fast gate plus the browser load gate with measured layout checks bound the risk. Subjective finished presentation belongs to E5.
**Simplicity statement:** this phase changes `index.html` and `style.css` and fixes one header comment line in `js/app.js`; it adds no module, no script, no listener, no media-query change, no duplicate control layout, and no per-control class or id presentation rule. Presentation rules use only `section.panel-group`, `[aria-pressed="true"]` and the element selectors `button`, `select` and `input`, so controls added by other plans take the same look. It does not add controls, wire new behavior, restyle the canvas scene, write docs pages, or apply E5's finished-presentation polish.

**Current state (verified):**
- `index.html` - `<header class="hud">` contains `<section class="readout" aria-label="Readout">` with six `span.counter` entries (`tick`/`counter-tick`, `step ms`/`counter-step`, `fps`/`counter-fps`, `bodies`/`counter-bodies`, `particles`/`counter-particles`, `constraints`/`counter-constraints`), then four `<section class="panel-group">` sections carrying `data-group` `tools`, `toggles`, `scenarios`, `camera` and `aria-label` `Tools`, `Toggles`, `Scenarios`, `Camera`. `toggles` holds `<button id="pause-button" type="button" aria-pressed="false">Pause</button>`; `scenarios` holds `<button id="reset-button" type="button">Reset</button>`; `tools` and `camera` are empty. `<main class="stage">` holds `<canvas id="scene" aria-label="Physics playground canvas">`.
- `style.css` - `html, body` are `height: 100%; margin: 0`; `body` is `display: flex; flex-direction: column; font-family: system-ui, sans-serif; color: #ececf2; background: #232434`. `.hud` is `display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px`. `.readout, .panel-group` are `display: contents`. `.counter` is `font-size: 15px`; `.counter output` uses `font-variant-numeric: tabular-nums`. `button` has `font: inherit; padding: 6px 14px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; cursor: pointer`. The E2 focus rule is `button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid #a98ae0; outline-offset: 2px; }`. `.stage` is `flex: 1; min-height: 0`; `#scene` is `display: block; width: 100%; height: 100%`.
- `js/app.js` - line 1 is the two-sentence header `// HUD counters and Pause and Reset button wiring. An on toggle or a selected tool carries aria-pressed="true".`; `mountApp(document, hooks)` sets `aria-pressed` on `#pause-button` and has no other control references.
- `js/render.js` - `drawWorld(ctx, world, width, height)` starts with `ctx.clearRect`, so the canvas shows the element background behind it (`body` background `#232434`).
- `js/main.js` - `sizeCanvas()` reads `canvas.getBoundingClientRect()`; the resize listener updates `world.width` and `world.height` from the canvas backing store; `mountApp` and the frame loop read no panel geometry.
- `check.mjs` - the accessible-name assertion at the end strips HTML comments and checks every `<button>`, `<select>` and `<input>` in `index.html`; it does not inspect section labels, headings or layout.
- `docs/requirements.md` - items 35, 38, 62 to 65 state the behavior this phase implements.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists yet; the starting page controls sit pending user acceptance and are not cited as an accepted reference. The palette and control values above are the visual baseline.

**Read first (do not invent):**
- `index.html` - the exact `header.hud`, `section.readout`, four `section.panel-group`, Pause and Reset markup above.
- `style.css` - the exact body, `.hud`, `.readout, .panel-group`, `.counter`, `button`, focus-visible, `.stage` and `#scene` rules above; reuse their colors `#232434`, `#2e3045`, `#4a4c6b`, `#ececf2`, `#a3a4b8` and `#a98ae0`.
- `js/main.js` and `js/app.js` - `sizeCanvas()` and the Pause button contract; the panel is read through CSS by the browser, and no script reads panel markup.
- `check.mjs` - the existing final accessible-name assertion so the markup edit keeps it passing.
- `docs/requirements.md` - items 35, 38, 62 to 65, especially the split of item 64: E4 owns control height and gaps, panel width, and label/counter clipping and wrapping; E2 already owns page-level no-scroll and no-overlap.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element; extend the existing page styling values rather than inventing a new component.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the fast gate, browser-load gate, `toy-physics-serve` lock and port 8911.

**Build plan:**
1. `index.html` - replace `<header class="hud">` with `<aside class="panel" aria-label="Controls">` and its closing `</header>` with `</aside>`. Keep every existing element, id, `data-group` value, button type and text unchanged.
   - On `section.readout`, replace `aria-label="Readout"` with `aria-labelledby="readout-label"` and insert `<h2 id="readout-label" class="panel-label">Readout</h2>` as its first child.
   - On the `tools` section, replace `aria-label="Tools"` with `aria-labelledby="tools-label"` and insert `<h2 id="tools-label" class="panel-label">Tools</h2>` as its first child.
   - On the `toggles` section, replace `aria-label="Toggles"` with `aria-labelledby="toggles-label"` and insert `<h2 id="toggles-label" class="panel-label">Toggles</h2>` before `#pause-button`.
   - On the `scenarios` section, replace `aria-label="Scenarios"` with `aria-labelledby="scenarios-label"` and insert `<h2 id="scenarios-label" class="panel-label">Scenarios</h2>` before `#reset-button`.
   - On the `camera` section, replace `aria-label="Camera"` with `aria-labelledby="camera-label"` and insert `<h2 id="camera-label" class="panel-label">Camera</h2>` as its first child.
   - Leave `<main class="stage">`, `<canvas id="scene">` and the module script line unchanged.
2. `style.css` - replace the layout and control rules with the following exact rules, keeping the file header comment and the existing `#a98ae0` focus outline:
   - `html, body` keep `height: 100%; margin: 0;`. `body` uses `display: grid; grid-template-columns: minmax(0, 24vw) minmax(0, 1fr); font-family: system-ui, sans-serif; color: #ececf2; background: #232434;`.
   - Replace the `.hud` rule with `.panel { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 10px 8px; background: #1b1c29; border-right: 1px solid #4a4c6b; }`.
   - Replace `.readout, .panel-group { display: contents; }` with `.readout, .panel-group { display: flex; flex-direction: column; gap: 8px; min-width: 0; }` plus `.panel-group { padding-top: 10px; border-top: 1px solid #4a4c6b; }`.
   - Add `.panel-label { margin: 0; font-size: 13px; font-weight: 600; color: #a3a4b8; }`.
   - Replace `.counter { font-size: 15px; }` with `.counter { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; white-space: nowrap; }`. Keep `.counter output { font-variant-numeric: tabular-nums; }`.
   - Replace the `button` rule with `button, select, input { font: inherit; min-height: 40px; padding: 6px 12px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; cursor: pointer; }`.
   - Keep `button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid #a98ae0; outline-offset: 2px; }`.
   - Add `[aria-pressed="true"] { background: #a98ae0; border-color: #a98ae0; color: #232434; }` after the control rule, before or after the focus rule. This selector is the only pressed-state rule and applies to any control carrying the attribute.
   - Replace `.stage { flex: 1; min-height: 0; }` with `.stage { min-width: 0; min-height: 0; }`; keep `#scene { display: block; width: 100%; height: 100%; }`.
   - Add the single phone-width media query at the end of the file: `@media (max-width: 600px) { body { grid-template-columns: minmax(0, 32vw) minmax(0, 1fr); } .counter, .panel-label { font-size: 12px; } }`.
3. `js/app.js`, line 1 - replace the two-sentence header with the one-sentence header `// HUD counters and Pause and Reset button wiring, and the aria-pressed state carried by an on toggle or a selected tool.` Change no other line.
4. `check.mjs` - no edit. The existing accessible-name assertion continues to pass because `#pause-button` and `#reset-button` keep their text and the new headings contain no control elements.
5. Docs - no `docs/` page changes. `docs/requirements.md` items 35, 38, 62 to 65 already state this behavior; the item 5 style rewrite is recorded in `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` for the release documentation pass and is not made in this phase. `README.md` belongs to E3.

**Callers / wiring to update:**
- `index.html` - panel landmark, five section labels and their visible headings; no script reads these attributes.
- `style.css` - grid layout and panel styles apply to the existing `aside.panel`, `main.stage`, `section.readout`, `section.panel-group`, `button`, `select` and `input` elements; the new `[aria-pressed="true"]` rule styles the existing Pause state without any script change.
- `js/main.js`, `sizeCanvas()` - reads `canvas.getBoundingClientRect()` from the grid cell; the canvas remains in the same `main.stage` element and requires no change.
- `js/app.js`, `mountApp` - writes `aria-pressed` on `#pause-button` exactly as before; no change beyond line 1.
- `check.mjs` - retains the E2 accessible-name assertion over the edited `index.html`.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: `aside.panel` labelled region with `aria-labelledby` sections and visible headings for Readout, Tools, Toggles, Scenarios and Camera.
- `style.css` - changed: grid panel/canvas layout, panel width caps, group separation, control height and gaps, readout text sizing and no-wrap, and the `[aria-pressed="true"]` visible state.
- `js/app.js` - changed: line 1 file header becomes one sentence.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Apply presentation by selector only: groups by `section.panel-group`, pressed state by `[aria-pressed="true"]`, controls by `button`, `select` and `input`. Do not style a control by its id or by naming Pause, Reset, or another plan's future control.
- Do not hide overflow with `overflow-x: hidden` or a clip; the layout must fit without horizontal scroll.
- Do not change `mountApp`, `js/main.js`, the Pause/Reset click behavior, the E2 focus outline values or the reduced-motion starting state.
- Do not add controls, scripts, listeners, media-query listeners, modules, CSS variables or duplicate layout paths.
- Keep `check.mjs` free of timing assertions and DOM APIs, and add no new test functions.
- Permanent comments never name a plan or a phase.
- Stay inside E4: no README rewrite (E3), no `docs/requirements.md` edit (release docs pass), no scene rendering change and no subjective finished-presentation pass (E5).

**Tests:**
- New/changed/deleted: none; `check.mjs` retains its existing assertions and zero test functions are added or deleted (REPO-RULES §3a budget 0/0 for this phase). The existing accessible-name assertion is the headless regression; the measured browser acceptance below proves the layout, sizing and pressed-state behavior.
- Fast gate: `node check.mjs`; `node --check` per `js/` file (`js/app.js`, `js/bodies.js`, `js/clock.js`, `js/cloth.js`, `js/events.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/vec2.js`, `js/world.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `index.html` and `style.css` change. Take the `toy-physics-serve` lock, serve the root on port 8911 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port 8911`, capture its PID, stop only that PID, and confirm the port no longer listens before releasing the lock. Agent generation: untouched.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Browser load gate: serve the root on port 8911 under the `toy-physics-serve` lock and open `http://127.0.0.1:8911/` in Playwright Chromium at 960x540 and at 390x844. Confirm the tick counter advances, `step ms` and `fps` show values, and the console shows zero errors at both sizes.
- Panel and canvas at both sizes: confirm the panel element is `aside.panel` with accessible name `Controls`, its bounding width is at most 240 px at 960 width (one quarter) and at most 130 px at 390 width (one third), the panel and `canvas#scene` bounding boxes do not intersect, the canvas bounding area is larger than the panel bounding area, the panel's computed background differs from the body background `rgb(35, 36, 52)` and it has a `1px solid rgb(74, 76, 107)` border-right, and `document.documentElement.scrollWidth` does not exceed the viewport width.
- Sections and labels at both sizes: confirm `section.readout` and each `section.panel-group` (`tools`, `toggles`, `scenarios`, `camera`) has `aria-labelledby` resolving to a visible `h2.panel-label` with text `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera`; every `section.panel-group` has a computed `border-top-width` of `1px`; every heading's bounding box lies inside the panel and does not overlap another heading or control.
- Controls and text at both sizes: confirm every `button`, `select` and `input` in the panel has a bounding height of at least 40 px; every pair of controls in the same `section.panel-group` has at least 8 px vertical spacing (next top minus previous bottom), and `#pause-button` and `#reset-button` do not overlap; every `.counter` and `.panel-label` has computed `font-size` of at least 12 px; every `.counter` has computed `white-space: nowrap`, and each `.counter` and `.panel-label` fits its box (`scrollWidth` does not exceed `clientWidth`) and does not extend past the panel's right edge.
- Visible pressed state: on normal load confirm `#pause-button` starts with `aria-pressed="false"` and computed background `rgb(46, 48, 69)`. Click Pause and confirm the button reads `Play`, has `aria-pressed="true"`, and has computed background and border-color `rgb(169, 138, 224)` and color `rgb(35, 36, 52)`. Click Pause again and confirm it returns to `Pause`, `aria-pressed="false"` and the base background. Also load with `prefers-reduced-motion: reduce` emulated and confirm the initial `Play` button with `aria-pressed="true"` shows the same pressed background.
- Save screenshots at desktop and phone width in `/tmp/opencode/` and state what each shows: the labelled panel with its separated sections, the counter readout without clipping or wrapping, the Pause/Reset controls, and the canvas as the larger region.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `index.html` uses `aside.panel` with `aria-label="Controls"`, and `section.readout` plus each `section.panel-group` is labelled by its visible `h2.panel-label` (`Readout`, `Tools`, `Toggles`, `Scenarios`, `Camera`).
- [ ] `style.css` lays out the panel and canvas as the specified grid with 24vw desktop and 32vw phone panel caps, distinct panel background and border, and separated groups.
- [ ] Every `button`, `select` and `input` has `min-height: 40px` and at least 8 px gaps in its group; `.counter` and `.panel-label` are at least 12 px and unclipped and unwrapped at both widths.
- [ ] `[aria-pressed="true"]` gives the control itself the visible accent background, border and text colors, with the Pause state still driven by `mountApp`.
- [ ] `js/app.js` line 1 is a one-sentence header; no other line changes.
- [ ] Named tests pass (`node check.mjs` prints `ok`).
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 functions added and 0 deleted.
- [ ] Fast phase gate and the browser load gate pass with measured desktop and phone checks; no slow gate.
- [ ] No `docs/` page changes are required; `docs/requirements.md` items 35, 38, 62 to 65 stay accurate and the item 5 rewrite remains in `docs-pass.md`.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/E4-grouped-panel-and-visible-control-states.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the control panel is one labelled region distinct from the canvas with five visibly separated labelled sections, the panel fits its desktop and phone width caps while the canvas stays the largest visible area, controls are at least 40 px tall with at least 8 px gaps, counters and labels are at least 12 px and do not clip or wrap at phone width, `[aria-pressed="true"]` is visibly indicated on the control itself, and the gates pass with desktop and phone screenshots.
