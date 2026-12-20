## Phase E5 - Finished presentation at desktop and phone width

**Status:** active.
**Depends on:** E4 (frozen contract in `phases/done/E4-grouped-panel-and-visible-control-states.md`: `header.hud` carries `aria-label="Controls"`, the panel is a labelled side region with the four `section.panel-group` sections and `section.readout`, sections show visible `::before` labels from `aria-label`, counters and labels are 12 px, controls are 40 px tall, and `[aria-pressed="true"]` is visible on the control).
**Scope:** a finished-presentation pass over the page at 960 by 540 and at 390 by 844 (item 71): give the panel a visible title from `header.hud`'s `aria-label`, set the panel title and section captions at weight 600 in the secondary tone `#a3a4b8` that `js/render.js` already uses for the floor, and give every `button`, `select` and `input` a hover and active paint state using the existing palette so controls visibly respond to pointer input. The pass keeps the E4 layout, measurements, captions, accessible names and pressed state. It adds no control, feature, markup, script, transition, breakpoint or behavior, and changes no `docs/` page. It ends with inspected screenshots at both widths; the plan's user-test stories are written when the `UT` row is reached and exercise these visible states.
**Gate level:** standard - a stylesheet-only presentation change with no behavior, markup, state, config or security seam. The fast phase gate and the browser load gate with computed-style measurements at desktop and phone width bound the risk.
**Simplicity statement:** this phase adds one `::before` rule to the existing caption selector, changes the caption color and weight and introduces the secondary tone `#a3a4b8` into `style.css`, and adds hover and active paint rules beside the existing control rule. It adds no controls, no features, no motion or transitions, no scrollbars, collapse, overflow rules, new breakpoints or other colors, and no markup or JavaScript; it deletes nothing. A control does not gain a new hover or active state beyond the two paint rules, and unsupported or disabled states are not styled because no control on the page uses them.

**Current state (verified):**
- `index.html` - `header.hud` carries `aria-label="Controls"` and contains `section.readout[aria-label="Readout"]` with six `span.counter` elements (`tick`, `step`, `fps`, `bodies`, `particles`, `constraints`) and four `section.panel-group` elements with `data-group` `tools`, `toggles`, `scenarios`, `camera` and `aria-label` `Tools`, `Toggles`, `Scenarios`, `Camera`. The only controls are `#pause-button` in `toggles` and `#reset-button` in `scenarios`; no `select` or `input` exists. `main.stage` holds `#scene`.
- `style.css` - `body` is a flex row; `.hud` is a flex column with `flex: 0 0 25%`, `min-width: 0`, `gap: 8px`, `padding: 10px 12px`, background `#2e3045` and a 1 px `#4a4c6b` right border, with a `max-width: 600px` rule setting `flex-basis: calc(100% / 3)` and 8 px horizontal padding. `.readout, .panel-group` are flex columns with `gap: 8px`; `.panel-group` has `padding-top: 8px` and a 1 px `#4a4c6b` top border. `.readout::before, .panel-group::before` render `content: attr(aria-label)` at `font-size: 12px`, `line-height: 1.2`, `color: #ececf2`, `white-space: nowrap`. `.hud` has no `::before` rule, so the panel's `aria-label` is not visible. `.counter` is 12 px and nowrap. `button, select, input` share `min-height: 40px`, `padding: 6px 14px`, `border: 1px solid #4a4c6b`, `border-radius: 6px`, `color: #ececf2`, `background: #2e3045` and `cursor: pointer`; there are no `:hover` or `:active` rules. `[aria-pressed="true"]` sets `background: #a98ae0; border-color: #a98ae0; color: #232434`. `:focus-visible` sets `outline: 2px solid #a98ae0; outline-offset: 2px`. `.stage` is `flex: 1; min-width: 0; min-height: 0` and `#scene` is `display: block; width: 100%; height: 100%`.
- `js/app.js` - `renderPaused()` writes `pauseButton.textContent` `Play` or `Pause` and `aria-pressed` `"true"` or `"false"`; `mountApp(document, hooks, initialPaused)` wires Pause and Reset only. No other control state exists.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists. The existing section caption rule and button rule in `style.css` are the only presentation references; `style.css` uses only `#ececf2`, `#232434`, `#2e3045`, `#4a4c6b` and `#a98ae0`, with `system-ui, sans-serif` and a `6px` radius. This phase adds `#a3a4b8` to `style.css` as the secondary tone; `js/render.js` already draws the floor line in `#a3a4b8`.
- `js/render.js` - `drawWorld` strokes the floor line in `#a3a4b8` (line 7), the source of the secondary tone used for captions in this phase.
- Browser measurements at the E4 head: at 960 by 540 the panel is 240 px wide and the stage 720 px; at 390 by 844 the panel is 130 px wide and the stage 260 px; labels and counters are one line in their sections and zero console errors occur. The rendered page shows a flat caption hierarchy, since the panel title is absent and captions share the value text color, and no hover or active feedback on either button.

**Read first (do not invent):**
- `docs/requirements.md` - items 38, 62, 64, 65 and 71, the panel presentation, accessibility, phone-width, counter and label, and finished-interface clauses.
- `index.html` - `header.hud` and its `aria-label="Controls"`, `section.readout`, the four `section.panel-group` elements and their `aria-label` values, `#pause-button` and `#reset-button`.
- `style.css` - `body`, `.hud`, the `max-width: 600px` rule, `.readout, .panel-group`, `.panel-group`, the `::before` label rule, `.counter`, `button, select, input`, `[aria-pressed="true"]`, `:focus-visible`, `.stage` and `#scene`.
- `js/app.js` - `mountApp(document, hooks, initialPaused)`, `renderPaused()` and the Pause and Reset listeners; only `aria-pressed` is written.
- `js/render.js` - `drawWorld` strokes the floor line in `#a3a4b8`, the existing source of the caption secondary tone.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Reference element:** no accepted reference element exists. The panel title uses the existing `.readout::before, .panel-group::before` caption rule as its reference and shares its computed font family, size, weight, line-height, color and white-space exactly. Hover and active states extend the control's own existing `button, select, input` rule and change only paint properties, keeping its font, padding, border width, radius, min-height and focus outline. The only color added to `style.css` is the secondary tone `#a3a4b8`, already drawn by `js/render.js` for the floor line; the remaining rules use `#232434`, `#2e3045`, `#4a4c6b`, `#a98ae0` and `#ececf2`. The reason for the caption change is that section captions and values currently share one tone and weight; the secondary tone and weight 600 separate the caption from the value text, and a panel title makes the control panel's existing `aria-label` visible. No entry is added to `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`.

**Build plan:**
1. `style.css`, caption rule - replace the selector list `.readout::before, .panel-group::before` with `.hud::before, .readout::before, .panel-group::before` and replace `color: #ececf2;` with `font-weight: 600;` and `color: #a3a4b8;`. Keep `content: attr(aria-label);`, `font-size: 12px;`, `line-height: 1.2;` and `white-space: nowrap;` unchanged. This renders `Controls` from `header.hud`'s existing `aria-label` as the first item in the panel column and sets the same caption look on the panel title and every section label, with the secondary tone `#a3a4b8`.
2. `style.css`, control states - insert the following two rules directly below the existing `button, select, input` rule and above `[aria-pressed="true"]`:
   ```css
   button:not([aria-pressed="true"]):hover,
   select:hover,
   input:hover {
     background: #4a4c6b;
     border-color: #a3a4b8;
   }

   button:not([aria-pressed="true"]):active,
   select:active,
   input:active {
     background: #a98ae0;
     border-color: #a98ae0;
     color: #232434;
   }
   ```
   These rules change only background, border-color and color. The `:not([aria-pressed="true"])` guard keeps a pressed control on the `[aria-pressed="true"]` accent fill while hovered or pressed. Both state rules keep the control's box metrics unchanged and appear in source order hover then active, so active wins while both match. Do not add a transition, transform or other layout property.
3. `style.css` - change nothing else. Keep `:focus-visible`, `.hud`, the phone `max-width: 600px` rule, `.panel-group`, `.counter`, `.stage` and `#scene` as they are.
4. No `index.html`, `js/`, `check.mjs` or `docs/` change. `header.hud` already carries `aria-label="Controls"`; the `::before` rules read existing `aria-label` attributes. `js/app.js` stays unchanged and its `aria-pressed` writes remain the only control-state source.
5. No test, configuration, migration or `docs/` page is created or updated. `README.md` belongs to E3 and `docs/requirements.md` is already accurate.

**Callers / wiring to update:**
- `style.css` - the caption and control rules are the only stylesheet source for `.hud`, `section.readout`, `section.panel-group` and controls; no other file assigns those styles. The caption selector names containers, never a control id.
- `index.html` - no change; `header.hud` already provides `aria-label="Controls"` for the new `.hud::before` title and each section already provides its `aria-label` for its label.
- `js/app.js` - no change; `renderPaused()` writes the `aria-pressed` attribute that `[aria-pressed="true"]` styles, and the new rules leave the pressed state in place.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no change; no accepted reference exists and none is added.

**Config / schema / migrations:**
- None. No configuration key, stored state, migration or saved record is added. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: visible `Controls` panel title, secondary caption tone and weight on the shared caption rule, and hover and active paint states on controls.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path; every asset path stays relative.
- Presentation rules apply by selector: panel and sections by `.hud`, `section.readout` and `section.panel-group`, labels by their `::before` rules, state by `[aria-pressed="true"]`, controls by `button`, `select` and `input`. Never name `#pause-button`, `#reset-button`, an output id or another control id in CSS.
- Keep the existing page palette and add only the one secondary tone `#a3a4b8`; use only `#232434`, `#2e3045`, `#4a4c6b`, `#a98ae0`, `#ececf2` and `#a3a4b8` with `system-ui, sans-serif` and the existing `6px` radius. Add no other color, font family, transition or animation.
- Do not add controls, markup, JavaScript, a breakpoint, another `@media` rule, scrollbars, panel collapse, `overflow` or clip rules, fixed or absolute positioning, or any property that changes a control or section rectangle beyond the E4 measurements. Hover and active rules change paint only.
- Keep the pressed state stronger than hover: a control with `aria-pressed="true"` keeps background and border `#a98ae0` and text `#232434` while hovered or pressed, and focused controls keep the `:focus-visible` outline.
- Do not change `js/app.js`, `js/main.js`, `js/clock.js`, `js/world.js`, `js/render.js`, `index.html` or `check.mjs`; no behavior, state or feature changes.
- Do not edit `docs/requirements.md`; no `docs/` page or `README.md` is created or updated in this phase.
- No new test function and no timing assertion; do not add a stylesheet text assertion to `check.mjs`.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. No new test function is justified; the browser load gate objectively measures the caption, hover, active and pressed computed styles, control rectangles and both widths. Existing `check.mjs` remains unchanged and must pass.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load is required because `style.css` changes. Serve the root with `python3 serve.py --port 8912` under the `toy-physics-serve` lock and drive Playwright Chromium at 960 by 540 and 390 by 844, measuring the items in the acceptance test and saving and inspecting a screenshot at each width.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`; run the fast gate commands and confirm they pass.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port 8912`, and stop only the PID that command started while holding the lock, then release `toy-physics-serve`.
- Desktop 960 by 540, normal motion, pointer input: open `http://127.0.0.1:8912/`, confirm the tick counter increases over 500 ms and there are zero console errors. Measure `header.hud`, `main.stage` and `#scene`: the panel is at most 240 px wide, panel and stage rectangles do not overlap, the canvas area is larger than the panel area, and the panel width is 240 px.
- Caption proof, both widths: `.hud::before` has computed `content` `"Controls"`, is visible in the panel above the `Readout` label, and has computed font family, font size 12 px, font weight 600, line height `14.4px` (unitless 1.2 at 12 px), color `rgb(163, 164, 184)` and `white-space: nowrap` equal to each `section.readout` and `section.panel-group` `::before` (the reference element). Each caption's right edge stays inside the panel and its section shows `scrollWidth <= clientWidth`. Every `.counter` stays on one line with `white-space: nowrap`, computed font size at least 12 px, and `scrollWidth <= clientWidth`. Record the measured values.
- State proof, desktop pointer: record the Reset button's bounding rectangle and computed background color, border-color and text color at rest; move the pointer over Reset and confirm background `rgb(74, 76, 107)`, border-color `rgb(163, 164, 184)`, text color `rgb(236, 236, 242)`, and an unchanged bounding rectangle; move the pointer off and confirm the rest colors return with the same rectangle. Move the pointer over Pause while `aria-pressed="false"` and record its hover colors; press and hold the pointer button with the pointer still over Pause and confirm computed background and border-color `rgb(169, 138, 224)` and text color `rgb(35, 36, 52)` while active; release and confirm Pause shows `Play` with `aria-pressed="true"` and the accent colors with an unchanged rectangle. Hover the pressed Pause and confirm the background stays `rgb(169, 138, 224)` and text color stays `rgb(35, 36, 52)`. Click Pause again and confirm it shows `Pause` with `aria-pressed="false"` and the tick increases. Record before and after rectangles of Pause, Reset and every section and confirm no state change moves or resizes any of them.
- Phone 390 by 844, normal motion: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. The panel is at most 130 px wide, panel and stage do not overlap, and the canvas area is larger than the panel area. The `Controls` title and all section captions are visible, on one line, at 12 px weight 600 in color `rgb(163, 164, 184)`, and within the panel; every `.counter` has font size at least 12 px, stays on one line and does not overflow its section; every control is at least 40 px tall with at least 8 px between adjacent controls. Tap or click Pause and confirm it switches to `Play` with `aria-pressed="true"` and the accent fill `rgb(169, 138, 224)` and text `rgb(35, 36, 52)`; click again to resume and confirm the tick increases. Zero console errors and unchanged rectangles of all controls and sections.
- Screenshots: save `/tmp/opencode/e5-desktop.png` at 960 by 540 and `/tmp/opencode/e5-phone.png` at 390 by 844, inspect both, and report what each shows: the `Controls` title and section captions in the secondary tone, visible separation between groups, full-width controls with visible boundaries and pressed accent, a scene distinct from and readable beside the panel, and no clipped or wrapped text. State that the user still judges the finished look in the `UT` stories; no screenshot replaces that judgment.
- Stop only the server process started for this check, while holding the lock, then release `toy-physics-serve`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `.hud::before` renders `Controls` from `header.hud`'s `aria-label` as the panel's first flex item; `.hud::before`, `.readout::before` and `.panel-group::before` share font size 12 px, weight 600, computed line-height `14.4px`, color `#a3a4b8` and `white-space: nowrap`; no caption or counter clips, wraps or overflows at 390 by 844.
- [ ] Controls show the `#4a4c6b` fill and `#a3a4b8` border on hover when not pressed, the `#a98ae0` accent fill and border with `#232434` text while active, and keep the pressed `#a98ae0`/`#232434` look under hover and active when `aria-pressed="true"`. Control and section rectangles do not change across hover, active, pressed and unpressed states; `:focus-visible` still draws its 2 px `#a98ae0` outline.
- [ ] The layout keeps the E4 measurements at both widths: no overlap, panel width within 240 px desktop and 130 px phone, canvas larger than panel, controls at least 40 px tall, gaps at least 8 px, no horizontal scroll at phone width.
- [ ] The browser load gate passes at desktop and phone width with the caption, state, layout, tick and zero-console-error measurements recorded; both screenshots are saved and inspected and their content reported.
- [ ] Test budget respected (REPO-RULES §3a); zero test functions added or deleted; receipt reports functions added/deleted and any line counts as observations only.
- [ ] Fast phase gate and browser load gate pass; no slow gate applies.
- [ ] No `docs/` page changes are required for this phase (`README.md` belongs to E3 and `docs/requirements.md` stays unchanged); no permanent comment names a plan or phase.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` (frozen contract only) and flip the `full-plan.md` status row to `done`; promote the next phase and detail it in the same session, unless the next row is the user-test phase, which stays `ready` with no phase document.

**Exit:** the interface reads as finished at 960 by 540 and 390 by 844: the panel has a visible `Controls` title, section captions stand apart from value text in the secondary tone, controls visibly respond to hover and press while the pressed state stays visible, the scene reads clearly beside the panel, and screenshots at both widths are inspected and reported.
