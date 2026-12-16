## Phase E4 - Grouped panel and visible control states

**Status:** active.
**Depends on:** E2 (done, `phases/done/E2-responsive-layout-and-accessibility.md`).
**Scope:** the panel clauses of item 64 and item 65, and the visible presentation clauses of items 35 and 38 named for this plan: the control panel is one labelled region distinct from the canvas, its groups are labelled sections with visible separation, controls are at least 40 px tall with at least 8 px gaps, no label or counter clips or wraps at phone width, counter text is at least 12 px in the one fixed readout region, and a control with `aria-pressed="true"` is visibly indicated on the control itself. The page-level phone-width half of item 64 belongs to E2 (done).
**Gate level:** standard - user-visible layout and control-state styling in `index.html`, `style.css` and the Pause wiring, no durable state, config or security seam; targeted headless check plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase groups the controls this tree has (the readout counters and the Pause and Reset buttons) into labelled panel sections and styles every rule by element or attribute selector, so groups and controls added later take the same look. It creates no empty future group, no tool, toggle, scenario or camera control, and no sidebar layout: this tree has a wrapping top header (see Current state), and the width-fraction panel clauses written for a sidebar panel in another starting tree cannot be measured on it. It does not do the finished-presentation polish of E5 or the README of E3.

**Current state (verified):**
- `index.html:10-19` - the panel is `header.hud` holding six `span.counter` elements (tick, step, fps, bodies, particles, constraints) followed by `button#pause-button` ("Pause") and `button#reset-button` ("Reset"). There is no `section.panel-group`, no `section.readout`, no visible group label and no `aria-pressed` anywhere in this tree; plan prose naming those describes a different starting tree and does not govern this phase, as E2 recorded. No `select` or `input` exists.
- `style.css:20-26` - `.hud` is `display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px; padding:10px 14px`, visually continuous with the page background (`body` background `#232434`, `style.css:17`). `style.css:36-44` - `button` is `font:inherit; padding:6px 14px; border:1px solid #4a4c6b; border-radius:6px; color:#ececf2; background:#2e3045; cursor:pointer`, with no minimum height, so a button renders about 34 px tall. `style.css:28-30` - `.counter` is `font-size:15px` with no `white-space` rule.
- `style.css:46-49` - the generalised focus rule from E2: `button:focus-visible, select:focus-visible, input:focus-visible` with `outline: 2px solid #a98ae0; outline-offset: 2px`. `ui-reference.md` names no accepted reference element, so the existing button colours and the focus outline are the reference styling for this phase.
- `style.css:51-60` - `.stage` is `flex:1; min-height:0` and `#scene` is `display:block; width:100%; height:100%`, so the canvas area already dominates the page. No `@media` rule, no `min-width` and no fixed-width element exists.
- `js/app.js:7-25` - `mountApp(document, hooks)` owns the local `paused` flag, seeds it from `hooks.startPaused === true`, flips it on Pause click, sets the button text to "Play" or "Pause" both in the handler and once at mount, and calls `hooks.onTogglePause(paused)`. No `aria-pressed` is set on either button.
- `check.mjs:87-111` - the E2 accessible-name block reads `index.html` and throws naming any `button` without text or `aria-label` and any `select` or `input` without `aria-label`. It prints `ok` at the end.

**Read first (do not invent):**
- `docs/requirements.md` items 35, 38, 62, 64 and 65.
- `index.html`, `style.css`, `js/app.js` and `check.mjs` - the signatures and lines above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `index.html` - restructure the header content into two labelled groups, keeping `header` and class `hud` and every counter and button `id` unchanged:
   - Add `aria-label="Playground controls"` to the opening `header` tag, making the panel the one labelled region from the plan.
   - Wrap the six `span.counter` elements in `<section class="panel-group" data-group="readout" aria-label="Counters">...</section>`. As the first child of the section add `<h2 class="panel-group-label">Counters</h2>`.
   - Wrap the two buttons in `<section class="panel-group" data-group="toggles" aria-label="Playback">...</section>`. As the first child add `<h2 class="panel-group-label">Playback</h2>`.
   - No other markup change: no new control, no empty group, no icon.
2. `style.css` - panel, group, control and pressed-state rules, styled by element and attribute only (never by a control id):
   - `.hud` keeps `display:flex; flex-wrap:wrap; align-items:center` and gains a background distinct from the body and from the canvas stage, `background:#2e3045`, plus `border-bottom:1px solid #4a4c6b`, so the panel reads as its own region against `body` `#232434`. Keep `padding:10px 14px` and the row gap at least 8 px.
   - Add `.panel-group { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }`. The second group also gets visible separation from the first through the existing header gap, plus `border-left:1px solid #4a4c6b; padding-left:16px` on `.panel-group + .panel-group`.
   - Add `.panel-group-label { font-size:12px; font-weight:600; margin:0; white-space:nowrap; }` (the visible label on each group; `margin:0` because no heading reset exists in the sheet).
   - `button` gains `min-height:40px`. Keep every other declaration byte-identical.
   - Add `button[aria-pressed="true"], select[aria-pressed="true"], input[aria-pressed="true"] { background:#a98ae0; border-color:#a98ae0; color:#232434; }` so a pressed control is visibly indicated on itself, in the accent colour the focus rule already uses. Reset carries no `aria-pressed` (it is a momentary action, not a toggle) and keeps the plain button look.
   - `.counter` gains `white-space:nowrap`. Keep `font-size:15px`.
   - No `@media` rule and no other stylesheet change. If the browser proof in step 5 measures clipping, wrapping or overlap at phone width, the only allowed fix is inside the `.hud`, `.panel-group`, `.panel-group-label` or `.counter` rules above, keeping every control inside the header.
3. `js/app.js` - `mountApp` sets `aria-pressed` on the Pause button from the same `paused` flag that owns its label, with no new state:
   - In the click handler, after the existing `pauseButton.textContent = ...` line, set `pauseButton.setAttribute("aria-pressed", String(paused));` before the `hooks.onTogglePause(paused)` call. The handler otherwise stays unchanged.
   - In the mount-time label line (`js/app.js:25`), add the matching `pauseButton.setAttribute("aria-pressed", String(paused));` immediately after it, so a reduced-motion start shows the pressed state before any click.
   - `js/main.js` is unchanged: its `paused` flag already follows `onTogglePause`, and the reduced-motion seed from E2 is untouched.
4. `check.mjs` - add one throw block before the final `console.log("ok")`, after the E2 accessible-name block, in the same style (read `index.html` once into the existing `html` string; do not re-read the file). The block fails with a thrown `Error` naming the offending markup when any of these holds: a `section` whose class includes `panel-group` has no non-empty `aria-label` or no non-empty `data-group` in its opening tag; a `panel-group` section has no `<h2>` label with non-empty text before its closing `</section>`. Match with global regular expressions over the HTML string, as the E2 block does. This block is the item 38 labelled-group proof for groups present now and added later.
5. Browser proof (Acceptance test below), including the pressed-state look and phone width. Fix only defects this proof measures, in `style.css` per step 2 or in the `aria-pressed` wiring per step 3.

**Callers / wiring:**
- `js/main.js` is the sole `mountApp` caller and is unchanged. No hook is added, removed or renamed; `onTogglePause` and `onReset` wiring is untouched.
- No caller of the panel-group or pressed rules exists outside `style.css` and `index.html`. The selector-based rules apply to groups and controls added later, in this tree and at merge.

**Config / schema / migrations:**
- None. Nothing is stored; the pressed state lives only in the DOM attribute the stylesheet reads.

**Touched files:**
<!-- touched-files:start -->
- `index.html` - changed: header labelled as the panel region, counters and buttons wrapped in two labelled `section.panel-group` groups with visible `h2` labels.
- `style.css` - changed: distinct panel background and border, panel-group layout, separation and label rules, 40 px minimum button height, pressed-control indication by `[aria-pressed="true"]`, nowrap counters.
- `js/app.js` - changed: Pause button `aria-pressed` set from the `paused` flag at mount and on click.
- `check.mjs` - changed: headless check that every `section.panel-group` has an `aria-label`, a `data-group` and a visible text label.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Style by element and attribute selector only. Never name a control id, a group name or a future control in a selector.
- Do not create an empty panel group for tools, scenarios or camera. A group with no control in this tree earns no box.
- Do not give Reset an `aria-pressed` state or turn it into a toggle. It is a momentary action.
- Do not add a second pause flag or mirror the pressed state anywhere but the Pause button attribute. The one `paused` flag in `mountApp` owns label and attribute together.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: one added throw block for labelled panel groups (step 4). Zero new test functions; this phase extends the one script within the REPO-RULES section 3a budget.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the page structure, the stylesheet and the Pause wiring change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port in AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, stopping only the server this session started, by its PID. Open the page at desktop width (960 by 540). Confirm the tick counter advances, zero console errors, both group labels ("Counters" and "Playback") are visible, every button measures at least 40 px tall, adjacent controls measure at least 8 px apart, and the header panel area is smaller than the canvas area.
- Confirm the pressed state on the control itself: with the page running, `pause-button` has no `aria-pressed="true"` and the plain button background; click Pause and confirm `aria-pressed="true"`, the computed background differs from the plain button background, the label reads "Play" and ticks stop; click again and confirm the plain look, "Pause" and advancing ticks. Repeat the first click check with `prefers-reduced-motion: reduce` emulated before load: the button starts pressed and reading "Play".
- At phone width 390 by 844, confirm `document.documentElement.scrollWidth` does not exceed the viewport width, no counter or group label is clipped or wraps (`scrollWidth` of each `.counter` and `.panel-group-label` does not exceed its `clientWidth`), the header controls do not overlap each other, the tick counter advances, and the console carries no error. Save desktop and phone screenshots.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `node check.mjs` passes with the panel-group block, and removing the `aria-label` of one group in a scratch copy makes it fail.
- [ ] The panel is one labelled region distinct from the canvas, with two labelled sections, visible group labels and visible separation between groups.
- [ ] Every button is at least 40 px tall with at least 8 px gaps, counter text is at least 12 px, and no label or counter clips or wraps at phone width.
- [ ] `aria-pressed="true"` is visibly indicated on the Pause control itself at mount (including the reduced-motion start) and on every click; Reset carries no pressed state.
- [ ] Named checks pass and the browser load reports ticks advancing with zero console errors at desktop and phone width.
- [ ] Safety commit on branch `plan-e` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E4-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the panel is one labelled region with labelled, separated groups for the counters and the playback controls, controls meet the size and gap floor, no label or counter clips or wraps at phone width, and the Pause pressed state is visible on the control itself through the one `aria-pressed` attribute.
