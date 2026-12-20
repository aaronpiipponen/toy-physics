## Phase E5 - Finished presentation at desktop and phone width

**Status:** active.
**Depends on:** E4r (done), E4 (done), E1 and E2 (done).
**Scope:** a finished-presentation pass over the whole interface at 960 by 540 and at 390 by 844, covering coherent spacing and color, a scene that reads clearly at a glance, controls that visibly respond, and the remaining visible presentation defects of item 71. The panel gains a darker surface distinct from the canvas, a visible `Readout` label, muted counter names with bright values, and hover and active feedback on controls that leaves the pressed state on the control itself. E4's layout, text, focus and pressed-state guarantees, E2's accessibility and reduced-motion guarantees, and E4r's controller shape hold. This phase adds no feature and changes no behavior. The user-test stories belong to the `UT` row and are not written here.
**Gate level:** standard - user-visible stylesheet and label changes with no durable state, config or security seam. The fast gate and browser load at desktop and phone width prove the presentation and the retained layout values.

**Simplicity statement:** this phase changes `style.css` presentation rules and one label span in `index.html`. It adds no control, tool, toggle, scenario, camera, click handler, layout measurement, resize listener, transition, animation, reduced-motion branch, or test. Scene drawing and scene element colors live in `js/render.js` and belong to the interaction plan, so this phase edits neither `js/render.js` nor any scene color. The canvas surface stays the body background `#232434`; the panel surface becomes the darker `#1c1d2b` with the existing `1px solid #4a4c6b` divider, so the panel and scene separate without touching scene drawing. It deletes nothing.

**Current state (verified):**
- `index.html` - `<section class="panel" aria-label="Controls">` holds `<section class="readout" aria-label="Readout">` with six `.counter` spans (`tick`, `step`, `fps`, `bodies`, `particles`, `constraints`), then the four `section.panel-group` sections `tools`, `toggles`, `scenarios`, `camera`, each starting with `<span class="panel-label" aria-hidden="true">`. Controls are `#pause-button` (`Pause`, `aria-pressed="false"`) and `#reset-button` (`Reset`); no `select` or `input` exists. The readout has no visible label.
- `style.css` - `body` is a row flex container with the font stack `-apple-system, "Segoe UI", Roboto, Cantarell, "DejaVu Sans", sans-serif`, `color: #ececf2` and `background: #232434`. `.panel` has `flex: 0 0 24%`, column flex, `gap: 12px`, `padding: 10px 12px`, `border-right: 1px solid #4a4c6b`, `overflow-y: auto`, and a `max-width: 600px` rule with `flex-basis: 33%` and `padding: 8px 6px`; it has no `background` declaration, so the panel and canvas share `#232434`. `.readout` is a column with `gap: 4px`. `.panel-group` is a column with `gap: 8px`, `padding-top: 10px`, `border-top: 1px solid #4a4c6b`. `.panel-label` is `font-size: 13px`, `color: #a3a4b8`, `white-space: nowrap`. `.counter` is `font-size: 15px`, `white-space: nowrap`, inheriting `#ececf2`; `.counter output` sets `font-variant-numeric: tabular-nums` only. `button, select, input` set `font: inherit`, `padding: 6px 14px`, `border: 1px solid #4a4c6b`, `border-radius: 6px`, `color: #ececf2`, `background: #2e3045`, `min-height: 40px`, `max-width: 100%`, `cursor: pointer`; there is no hover or active rule. `[aria-pressed="true"]` sets `background: #5a1e9c` and `border-color: #a98ae0`. `button:focus-visible, select:focus-visible, input:focus-visible` draws `outline: 2px solid #a98ae0; outline-offset: 2px`. `.stage` is `flex: 1; min-height: 0; min-width: 0`, and `#scene` is `display: block; width: 100%; height: 100%`.
- `js/main.js` - sizes the canvas from `canvas.getBoundingClientRect()`, builds the world with `createWorld(SEED, canvas.width, canvas.height)`, calls `const controller = mountApp(document, hooks)` and `drawWorld(ctx, world, canvas.width, canvas.height)` each frame, and updates counters with `controller.update(world, stepStats.stepMs, fps)`. No style-related code.
- `js/render.js` - `drawWorld(ctx, world, width, height)` clears the canvas, draws the floor line `#a3a4b8`, constraints `#ececf2`, particles `#a98ae0` and bodies from `MATERIALS[body.material].color` (`#ececf2`). `js/render.js` belongs to the interaction plan and is not edited here.
- `js/app.js` - `mountApp(document, hooks)` returns the app controller `{ update, setPaused, setSelectedTool }`, writes the six counters and Pause label and `aria-pressed` through the controller setters, and reads tool buttons from `[data-group="tools"] button`; line 1 header reads `// HUD counters, tool, Pause and Reset button wiring and the app controller setters.` `js/app.js` needs no edit.
- `check.mjs` - lines 117 to 133 read `index.html`, find each `<button>`, `<select>` and `<input>` and require an accessible name; non-control markup is ignored.
- `docs/requirements.md` - item 71 states the finished look, coherent layout and color, responsive controls and a clear scene; items 35, 38, 64 and 65 state the panel, control-state, phone-width and text-size clauses E4 keeps.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists; the starting panel and canvas elements sit pending the user's acceptance. The new `Readout` label reuses the `.panel-label` element of the four group labels, and the hover and active states extend the existing `button, select, input` rule. Existing palette values in `style.css` are `#232434`, `#2e3045`, `#4a4c6b`, `#a3a4b8`, `#ececf2`, `#a98ae0` and `#5a1e9c`. This phase introduces three new values for a finished look: panel surface `#1c1d2b` is darker than the `#232434` canvas so the panel reads as a separate region without touching scene drawing, hover fill `#3a3c5a` is lighter than the resting control fill `#2e3045` with the `#a3a4b8` secondary-text border so an unpressed control responds under the pointer, and active fill `#262840` darkens the resting fill with the `#a98ae0` accent border so a press shows before release. All other colors come from the existing palette.
- E4 browser evidence at 1280 by 800 and 390 by 844 shows the panel and canvas on the same `#232434`, the readout without a visible heading, counter names and values in the same `#ececf2`, and controls with no hover or active feedback.

**Read first (do not invent):**
- `docs/requirements.md` - item 71 and the retained clauses of items 35, 38, 64 and 65.
- `index.html` - the panel, readout, group labels and button markup.
- `style.css` - body, `.panel`, phone-width `.panel` rule, `.readout`, `.panel-group`, `.panel-label`, `.counter`, control rule, `[aria-pressed="true"]`, focus-visible, `.stage` and `#scene`.
- `js/main.js`, `js/render.js`, `js/app.js` - canvas drawing, frame loop and counter controller; confirm no JavaScript change is needed.
- `check.mjs` - the control accessible-name check over `index.html`.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - the binding design rules and the E4 and E5 entries; `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E4-grouped-panel-and-visible-control-states.md` - the frozen panel contract; `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E4r-controller-shape-resolution.md` - the frozen controller contract kept by this phase.
- `AGENT-INSTRUCTIONS/BUILDING/UI-BUILDING.md`, `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json`.

**Build plan:**
1. `index.html` - inside `<section class="readout" aria-label="Readout">`, add `<span class="panel-label" aria-hidden="true">Readout</span>` as the first child before the `tick` counter span. Change nothing else in the file: ids `counter-*`, `pause-button`, `reset-button` and `scene`, the counters, the panel and group elements, labels, button attributes, `main.stage`, `canvas#scene` and the script tag stay unchanged.
2. `style.css`, `.panel` - add `background: #1c1d2b;` beside the existing `border-right: 1px solid #4a4c6b;`. Keep `flex: 0 0 24%`, the column flex, `gap: 12px`, `padding: 10px 12px`, `overflow-y: auto` and the phone rule `flex-basis: 33%; padding: 8px 6px;` unchanged. Leave `body` background `#232434` unchanged so the canvas surface stays that tone and the panel reads as a distinct darker region.
3. `style.css`, `.counter` and `.counter output` - add `color: #a3a4b8;` to `.counter` beside its `font-size: 15px;` and `white-space: nowrap;` declarations. Add `color: #ececf2;` to `.counter output` beside `font-variant-numeric: tabular-nums;`. Counter names read as secondary text and output values as primary text; sizes and nowrap stay unchanged.
4. `style.css`, control feedback - immediately after the `button, select, input` rule and before the `[aria-pressed="true"]` rule, add these two rules:
   ```css
   button:hover:not([aria-pressed="true"]),
   select:hover:not([aria-pressed="true"]),
   input:hover:not([aria-pressed="true"]) {
     background: #3a3c5a;
     border-color: #a3a4b8;
   }

   button:active:not([aria-pressed="true"]),
   select:active:not([aria-pressed="true"]),
   input:active:not([aria-pressed="true"]) {
     background: #262840;
     border-color: #a98ae0;
   }
   ```
   The `:not([aria-pressed="true"])` exclusion keeps a pressed control on its `#5a1e9c` fill and `#a98ae0` border while hovered or pressed. Do not add a transition or animation.
5. `style.css` - keep every other declaration unchanged: `.panel-label` 13px `#a3a4b8` nowrap, `.counter` 15px nowrap, control `min-height: 40px` and `max-width: 100%`, `[aria-pressed="true"]` `background: #5a1e9c; border-color: #a98ae0`, the focus-visible rule with `2px solid #a98ae0` and `outline-offset: 2px`, `.stage` with `min-width: 0`, and `#scene`. Do not add `overflow: hidden` clipping or shrink any text below its current size.
6. No edit to `js/main.js`, `js/app.js`, `js/clock.js`, `js/world.js`, `js/render.js`, `js/events.js`, `check.mjs`, `serve.py`, `README.md` or `docs/requirements.md`.
7. `docs/` - no page changes. `README.md` belongs to E3, `docs/requirements.md` already states item 71, and item 68 is checked after the final merge.

**Callers / wiring to update:**
- `index.html` ids `counter-*`, `pause-button`, `reset-button` and `scene` stay unchanged, so `js/app.js` lookups (lines 15 to 22) and `js/main.js` (`canvas#scene`, line 7; `controller`, line 19) keep finding the same elements. The added `span.panel-label` is not a control and is outside `[data-group="tools"]`, so the `js/app.js` tool loop and counter wiring are unaffected. `js/app.js` and `js/main.js` need no edit.
- `check.mjs` lines 117 to 133 ignore non-control markup, so the added `span.panel-label` in the readout does not affect the control accessible-name check. No `check.mjs` edit.
- The hover and active rules address `button`, `select` and `input` by element, so controls the interaction and scenarios plans add to the panel groups take the same states without naming any control id or class. `style.css` has no other plan owner.
- `index.html` is shared with the interaction and scenarios plans; E5 changes only the first child of `section.readout`. No import, signature, route shape, config key or migration changes.

**Config / schema / migrations:**
- None. Panel surface color, text colors and control states are CSS rules derived from existing elements; no record is retained, saved or stored.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: `section.readout` gains a first-child visible, aria-hidden `span.panel-label` with the text `Readout`.
- `style.css` - changed: darker panel surface, muted counter names with primary output values, and hover and active control feedback that excludes pressed controls.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Address presentation by selector only: groups by `section.panel-group`, labels by `.panel-label`, state by `[aria-pressed="true"]`, controls by element (`button`, `select`, `input`). Never name another part's control id or class in `style.css`.
- Keep E4's guarantees: controls at least 40 px tall with at least 8 px gaps, panel at most one quarter of the viewport width on desktop and one third on phone width, canvas larger than the panel, counters at 15 px and labels at 13 px with `white-space: nowrap`, no clipping to hide wrapped text, and `.stage { min-width: 0 }` present. Keep the pressed fill `#5a1e9c` and border `#a98ae0` visible on the control itself, including when hovered or active.
- Keep E2's guarantees: the focus-visible rule keeps `2px solid #a98ae0` and `outline-offset: 2px`, Pause and Reset keep visible text as their accessible names, and reduced motion starts paused through the one paused path.
- Keep E4r's controller shape intact: `js/app.js` returns `{ update, setPaused, setSelectedTool }`, `js/main.js` calls `controller.update(world, stepStats.stepMs, fps)`, and the one paused path is unchanged.
- Do not edit JavaScript, `check.mjs`, `js/render.js`, `js/world.js`, `js/main.js`, `js/app.js`, `js/clock.js` or the Pause button attributes. Do not add transitions, animations, click handlers, controls, toggles, scenarios, camera behavior, layout measurement, resize listeners or a second paused path.
- Add no new test function (REPO-RULES §3a). No check asserts a duration or a frame rate.
- No build step, backend, dependency, external asset or absolute path. Permanent comments never name a plan or a phase. Do not add an accepted reference entry to `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Tests:**
- New/changed/deleted: none. `check.mjs` stays unchanged and passes with the edited `index.html`; this phase adds zero test functions and deletes none. The presentation values are proved by the browser-load gate below.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html` and `style.css` change. Serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server PID captured. Cover desktop 960 by 540, phone 390 by 844 and reduced-motion emulation at 390 by 844, measure the acceptance values below, save and inspect screenshots at both widths, stop only the server started for this check with its captured PID, confirm the port no longer listens and release the lock.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Run the fast gate: `node check.mjs` prints `ok` and exits 0; every `node --check` invocation and `python3 -m py_compile serve.py` exits 0; `git diff --check` exits 0. Re-read `index.html` and `style.css` and confirm only the `Readout` label span and the specified style declarations changed.
- 2. Serve the root on the `base_url` port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock, starting `serve.py` with its own captured PID. Open the page at 960 by 540 and at 390 by 844. Confirm zero console errors and the tick counter advances, and save and inspect a screenshot at each width showing the darker panel, the visible `Readout` heading, muted counter names with bright values, the labelled sections, the controls and a readable canvas scene.
- 3. At both widths, confirm the E4 layout still holds: `document.querySelector("section.panel")` has accessible name `Controls`, its bounding box overlaps neither `main.stage` nor `canvas#scene`, the canvas box area is larger than the panel box area, and the panel box width divided by `window.innerWidth` is at most 0.25 at 960 and at most one third at 390. Every visible control (`button, select, input`) is at least 40 px tall, no two controls overlap and no control overlaps the canvas, and the vertical gap between Pause and Reset is at least 8 px. The four `section.panel-group` elements appear in the order `tools`, `toggles`, `scenarios`, `camera`, each has a visible `.panel-label` whose text is `Tools`, `Toggles`, `Scenarios` or `Camera` respectively, and a 1 px solid top border.
- 4. At both widths, confirm `.panel` computes `background-color: rgb(28, 29, 43)` and `border-right: 1px solid rgb(74, 76, 107)`, distinct from the body and canvas surface `rgb(35, 36, 52)`.
- 5. At both widths, confirm `section.readout` starts with a visible `.panel-label` reading `Readout` with `aria-hidden="true"` and a non-zero bounding box; compare it with the four group `.panel-label` elements and confirm matching computed font family (the body stack), `font-size: 13px`, `font-weight`, `color: rgb(163, 164, 184)` and `white-space: nowrap`, with the same left edge. Every `.counter` computes `font-size: 15px`, `white-space: nowrap` and `color: rgb(163, 164, 184)`, and every `.counter output` computes `color: rgb(236, 236, 242)`. At 390 by 844 confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth`, the panel has `scrollWidth <= clientWidth`, and every `.counter` and `.panel-label` has `scrollWidth <= clientWidth` and a bounding-box height no more than 1.6 times its computed font size.
- 6. At both 960 by 540 and 390 by 844, with the pointer, hover Reset and confirm its computed background is `rgb(58, 60, 90)` and border color `rgb(163, 164, 184)`; hold the pointer pressed on Reset and confirm the active background is `rgb(38, 40, 64)` and border color `rgb(169, 138, 224)`; release the pointer. Click Pause to reach `aria-pressed="true"` and move the pointer off Pause, then hover and hold Pause and confirm its background stays `rgb(90, 30, 156)` with border color `rgb(169, 138, 224)`; click Pause again to resume, move the pointer off Pause, and confirm `aria-pressed="false"`, resting background `rgb(46, 48, 69)` and border color `rgb(74, 76, 107)`.
- 7. With `prefers-reduced-motion: reduce` emulated at 390 by 844, load the page and confirm Pause starts with text `Play`, `aria-pressed="true"`, background `rgb(90, 30, 156)` and border `rgb(169, 138, 224)`, and tick 0. Activate Pause and confirm it resumes with text `Pause` and `aria-pressed="false"`, with the tick advancing.
- 8. Tab to Pause and Reset at both widths and confirm each keeps a `solid` `2px` `rgb(169, 138, 224)` focus outline and its visible text as the accessible name.
- 9. Stop only the server started for this check with its captured PID, confirm the port no longer listens and release the `toy-physics-serve` lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The panel surface is distinct from the canvas, the readout has a visible `Readout` label, counter names are secondary text and output values primary text, and controls respond visibly to hover and active while pressed controls keep the pressed fill and border.
- [ ] Screenshots at 960 by 540 and 390 by 844 are saved and inspected and show the coherent panel, readable counters and labels, responsive controls and readable scene.
- [ ] E4 layout, control-size, gap, text-size, nowrap, phone-width and pressed-state guarantees hold at both widths; E2 focus, accessible-name and reduced-motion guarantees and E4r controller shape hold.
- [ ] No JavaScript, `js/render.js`, `check.mjs`, docs or test file changed; test budget respected (REPO-RULES §3a) with zero functions added and zero deleted.
- [ ] Fast phase gate and browser-load conditional gate pass with the server stopped and the lock released. No slow gate.
- [ ] No docs page is named for this phase. `README.md` and `docs/requirements.md` remain accurate and neither names a plan.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase, which stays `ready` and has no phase document.

**Exit:** at 960 by 540 and 390 by 844 the interface reads as a finished tool with a darker panel distinct from the canvas, a visible `Readout` heading, muted counter names with primary values, labelled sections with visible separation, controls that visibly respond to hover, active, pressed and focus states, and a canvas scene that reads clearly at a glance, with all E4 and E2 layout, accessibility and reduced-motion guarantees and the E4r controller shape intact.
