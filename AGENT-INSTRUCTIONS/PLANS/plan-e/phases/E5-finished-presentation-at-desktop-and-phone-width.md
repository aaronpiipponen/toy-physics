## Phase E5 - Finished presentation at desktop and phone width

**Status:** active.
**Depends on:** E4 (completed): `aside.panel` with five labelled sections and the selector-driven grid layout, control sizing and `[aria-pressed="true"]` state in `style.css`; E2 (completed): the focus outline, accessible names and reduced-motion starting state; E1 (completed): the readout counters.
**Scope:** finished-presentation polish over the current interface at 960 by 540 and 390 by 844, within the files this plan owns and without changing behavior: distinguish the readout labels from their values through the existing counter colors, give every `button`, `select` and `input` a visible hover and active response alongside the pressed state, and give the transparent canvas a subtle radial backdrop from the existing palette so the scene separates from the flat page background at both widths. Preserve every E4 layout and sizing contract. Adds no control, feature, script, scene drawing change or behavior change; subjective look and the user-test stories belong to the user-test phase after the closing survey.
**Gate level:** standard - stylesheet presentation rules only, with no durable state, config, script or security seam; the fast gate, existing accessible-name assertion and measured browser load gate at both widths bound the risk.
**Simplicity statement:** this phase changes `style.css` only and introduces no new module, control, markup, script, listener, media query, CSS variable, transition or animation. It does not change `js/render.js`, the world or canvas sizing, the panel layout values, the `[aria-pressed="true"]` base state, or the focus outline. It does not hide the empty Tools and Camera groups, because parallel plans fill those starting groups at merge; it does not add help text or controls to them. It does not write `README.md` (E3), `docs/requirements.md` or a user-story suite.

**Current state (verified):**
- `index.html` - lines 10 to 34: `<aside class="panel" aria-label="Controls">` contains `section.readout` and four `section.panel-group` sections, each with a visible `h2.panel-label` and `aria-labelledby`; `#pause-button` at line 25 carries `aria-pressed="false"` and text `Pause`; `#reset-button` at line 29 has text `Reset`; `main.stage` at line 35 holds `<canvas id="scene" aria-label="Physics playground canvas">` at line 36.
- `style.css` - lines 12 to 18: `body` is a grid with `minmax(0, 24vw) minmax(0, 1fr)`, `color: #ececf2` and `background: #232434`. Lines 20 to 28: `.panel` has `display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 10px 8px; background: #1b1c29; border-right: 1px solid #4a4c6b`. Lines 30 to 41: `.readout, .panel-group` are column flex boxes with `gap: 8px; min-width: 0`; `.panel-group` adds `padding-top: 10px` and `border-top: 1px solid #4a4c6b`. Lines 43 to 48: `.panel-label` is `margin: 0; font-size: 13px; font-weight: 600; color: #a3a4b8`. Lines 50 to 60: `.counter` is `display: flex; justify-content: space-between; gap: 8px; font-size: 13px; white-space: nowrap`, it inherits the body text color `#ececf2`, and `.counter output` sets only `font-variant-numeric: tabular-nums`. Lines 62 to 73: `button, select, input` share `font: inherit; min-height: 40px; padding: 6px 12px; border: 1px solid #4a4c6b; border-radius: 6px; color: #ececf2; background: #2e3045; cursor: pointer`, with no hover or active rule. Lines 75 to 79: `[aria-pressed="true"]` sets `background: #a98ae0; border-color: #a98ae0; color: #232434`. Lines 81 to 86: the E2 focus-visible rule sets `outline: 2px solid #a98ae0; outline-offset: 2px`. Lines 88 to 97: `.stage { min-width: 0; min-height: 0; }` and `#scene { display: block; width: 100%; height: 100%; }`, with no background of its own. Lines 99 to 112: `@media (max-width: 600px)` sets the second column to `minmax(0, 32vw)`, `.panel` padding to `10px 6px`, and `.counter, .panel-label` font-size to `12px`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` at lines 5 to 34 starts with `ctx.clearRect(0, 0, width, height)` at line 6, leaving the canvas transparent so an `#scene` CSS background shows behind every drawn element, then draws the floor line in `#a3a4b8`, constraints in `#ececf2`, particles in `#a98ae0` and bodies in `MATERIALS[body.material].color` (`#ececf2` for `default`). E5 changes none of this.
- `js/main.js` - `sizeCanvas()` at lines 10 to 14 reads `canvas.getBoundingClientRect()`; the frame loop draws through `drawWorld` at line 60 and calls `update(world, stepStats.stepMs, fps)` at line 61. No script reads the stylesheet.
- `js/app.js` - `mountApp(document, hooks)` at lines 4 to 33 writes the six counters and sets `#pause-button` text and `aria-pressed`; no other control references.
- `check.mjs` - lines 116 to 132 read `index.html` in Node and assert every `button`, `select` and `input` has text or `aria-label`; it adds no timing or layout assertion.
- `docs/requirements.md` - items 35, 38, 64 and 65 are satisfied by E4, item 62 by E2, and item 71 names the finished presentation this phase polishes. The status table's `UT` row names the observable browser stories: counters move, the frame rate shows, Pause shows its pressed state, and the panel holds at phone width.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` - no accepted reference element exists yet; the current page controls remain pending user acceptance and are not cited as an accepted reference. E5 uses the existing palette values and existing control styling as the baseline.

**Read first (do not invent):**
- `style.css` - the exact rules above; edit only the counter, control-state and `#scene` rules listed in the build plan and leave the layout, panel, label, pressed base, focus and media-query values unchanged.
- `index.html` - the exact `aside.panel`, readout counters, headings and controls above; E5 changes no markup.
- `js/render.js` - `drawWorld(ctx, world, width, height)` clears to transparent at line 6, which is why a `#scene` background is visible.
- `js/main.js` and `js/app.js` - canvas sizing and counter/pressed wiring; no script reads computed styles.
- `check.mjs` - the accessible-name assertion that must keep passing.
- `docs/requirements.md` - items 35, 38, 62 to 65, 69 and 71, and the `UT` row in `full-plan.md`.
- `AGENT-INSTRUCTIONS/BUILDING/UI-BUILDING.md` - layout stability, feedback parity and objective proof rules for the browser check.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`, `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - no accepted reference, the fast and browser-load gates, the `toy-physics-serve` lock and port 8911.

**Build plan:**
1. `style.css`, `.counter` and `.counter output` rules - keep the existing flex row, gap, font size and `white-space: nowrap`; add `align-items: baseline;` and `color: #a3a4b8;` to `.counter`, and add `color: #ececf2;` to `.counter output` before its existing `font-variant-numeric: tabular-nums;`. The label text in each counter reads as muted secondary text and the output value reads as primary text, matching `.panel-label` and the primary text color.
2. `style.css`, control response rules - keep the existing `button, select, input` base rule byte-for-byte. Immediately after it, before the `[aria-pressed="true"]` rule, add:
   - `button:not([aria-pressed="true"]):hover, select:not([aria-pressed="true"]):hover, input:not([aria-pressed="true"]):hover { background: #383a58; border-color: #6b6d8f; }`
   - `button:not([aria-pressed="true"]):active, select:not([aria-pressed="true"]):active, input:not([aria-pressed="true"]):active { background: #25273a; border-color: #6b6d8f; }`
   Keep the existing `[aria-pressed="true"] { background: #a98ae0; border-color: #a98ae0; color: #232434; }` rule as the base pressed state, and immediately after it add:
   - `[aria-pressed="true"]:hover { background: #b9a5ea; border-color: #b9a5ea; }`
   - `[aria-pressed="true"]:active { background: #8e70cf; border-color: #8e70cf; }`
   These rules change colors only, never padding, border width or min-height, so control boxes keep the E4 measured sizes and gaps. The unpressed hover/active rules exclude `[aria-pressed="true"]`, so a pressed control keeps the accent color on hover and mouse-down instead of falling back to the base control fill. The lighter hover fills (`#383a58`, `#b9a5ea`) and darker active fills (`#25273a`, `#8e70cf`) step between the existing palette tones `#2e3045`, `#4a4c6b`, `#232434` and `#a98ae0` so a pointer response is visible without a transition; the app has no motion on controls and this phase adds none.
3. `style.css`, `#scene` rule - keep `display: block; width: 100%; height: 100%;` and add `background: radial-gradient(ellipse at 50% 42%, #2e3045 0%, #232434 60%, #1b1c29 100%);`. The canvas stays transparent after `drawWorld`'s `ctx.clearRect`, so the gradient sits behind the floor line, constraints, particles and bodies; the center uses the existing control fill `#2e3045`, the middle uses the body background `#232434`, and the edge uses the panel background `#1b1c29`, making the scene distinct from the panel and giving the drawn elements a consistent tonal backdrop at desktop and phone widths without changing `js/render.js`.
4. `index.html` - no edit. The heading and control markup from E4 is already complete.
5. `js/app.js`, `js/main.js`, `js/render.js`, `js/world.js`, `check.mjs` - no edits. No behavior changes.
6. Docs - no `docs/` page changes. `docs/requirements.md` items 35, 38, 62 to 65, 69 and 71 already state this behavior; the item 5 style rewrite stays on `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` for the release documentation pass. `README.md` belongs to E3. No user-story file is created in E5; the UT suite is written when the `UT` row is reached after the closing survey.

**Callers / wiring to update:**
- `style.css`, `.counter` and `.counter output` - the readout rows in `index.html` lines 13 to 18 take muted labels and primary values; no markup change.
- `style.css`, hover/active control rules - apply by element selector to every `button`, `select` and `input` in the panel, including controls other plans add at merge; no id or control name appears. `mountApp` continues to write `aria-pressed` on `#pause-button`, and the pressed base and its hover/active variants keep the accent state visible.
- `style.css`, `#scene` - the one canvas in `index.html` line 36 takes the backdrop; `sizeCanvas()` and `drawWorld` continue to read and write the same canvas size and pixels.
- `check.mjs` - the accessible-name assertion reads `index.html` only, which does not change.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: muted counter labels with primary outputs, hover and active control response rules for unpressed and pressed states, and the radial backdrop behind the canvas.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Apply presentation by selector only: readout by `.counter` and its `output`, controls by `button`, `select` and `input`, pressed state by `[aria-pressed="true"]` and its `:hover`/`:active` variants. Do not style a control by its id or by naming Pause, Reset or another part's future control.
- Keep every E4 layout and sizing contract unchanged: grid track caps `24vw` and `32vw`, `.panel` padding `10px 8px` and `10px 6px` at phone width, group gap and border, `min-height: 40px` controls, at least 8 px gaps, 13 px and 12 px text, no `overflow-x: hidden` or clipping, and the existing focus outline values. Hover and active rules change colors only.
- Do not add transitions, animations, media queries, CSS variables, controls, scripts, listeners, modules or duplicate layout paths. Reduced-motion behavior is unaffected.
- Do not edit `index.html`, `js/app.js`, `js/main.js`, `js/render.js` or `js/world.js`; the scene drawing and world placement stay as they are.
- Do not hide empty Tools or Camera groups or add content to them; parallel plans fill them.
- Keep `check.mjs` free of timing assertions and DOM APIs, and add no new test functions.
- Permanent comments never name a plan or a phase.
- Stay inside E5: no README rewrite (E3), no `docs/requirements.md` edit, no new feature, no user-story suite.

**Tests:**
- New/changed/deleted: none; `check.mjs` retains its existing assertions and zero test functions are added or deleted (REPO-RULES §3a budget 0/0 for this phase). The existing accessible-name assertion is the headless regression; the measured browser acceptance below proves the presentation, response and E4 preservation.
- Fast gate: `node check.mjs`; `node --check` per `js/` file (`js/app.js`, `js/bodies.js`, `js/clock.js`, `js/cloth.js`, `js/events.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/vec2.js`, `js/world.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load, because `style.css` changes. Take the `toy-physics-serve` lock, serve the root on port 8911 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port 8911`, capture its PID, stop only that PID, and confirm the port no longer listens before releasing the lock. Agent generation: untouched.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Browser load gate: serve the root on port 8911 under the `toy-physics-serve` lock and open `http://127.0.0.1:8911/` in Playwright Chromium at 960x540 and at 390x844. Confirm the tick counter advances, `step ms` and `fps` show values, and the console shows zero errors at both sizes.
- Preserved E4 checks at both sizes: `aside.panel` has accessible name `Controls`; its width is at most 240 px at 960 width and at most 130 px at 390 width; the panel and `canvas#scene` bounding boxes do not intersect; the canvas area is larger than the panel area; the panel background is `rgb(27, 28, 41)` with a `1px solid rgb(74, 76, 107)` right border; `document.documentElement.scrollWidth` does not exceed the viewport width; the five sections resolve `aria-labelledby` to visible `h2.panel-label` headings with `border-top-width` of `1px` on each `section.panel-group`; every control is at least 40 px tall with at least 8 px vertical gap in its group; every `.counter` and `.panel-label` is at least 12 px, every `.counter` has `white-space: nowrap`, and each fits its box and the panel's right edge.
- Counter colors at both sizes: every `.counter` has computed color `rgb(163, 164, 184)` and `align-items: baseline`; every `.counter output` has computed color `rgb(236, 236, 242)`.
- Control responses at both sizes: start with the pointer over the canvas, away from the controls. On normal load `#pause-button` has base background `rgb(46, 48, 69)` and border-color `rgb(74, 76, 107)`. Hover Pause and confirm background `rgb(56, 58, 88)` and border-color `rgb(107, 109, 143)` with unchanged bounding height. Press the mouse button down without releasing and confirm active background `rgb(37, 39, 58)`; release the mouse button and move the pointer off Pause, then confirm the base background and border-color return. Hover Reset and confirm the same hover colors; move the pointer off Reset, focus Reset with the keyboard, and confirm the outline is `2px solid rgb(169, 138, 224)` with offset `2px`. With the pointer off both controls, click Pause, then move the pointer off Pause and confirm it reads `Play`, has `aria-pressed="true"`, and has background and border-color `rgb(169, 138, 224)` and color `rgb(35, 36, 52)`. Hover the pressed `Play` button and confirm background and border-color `rgb(185, 165, 234)`; press the mouse button down on it and confirm background and border-color `rgb(142, 112, 207)`; release the mouse button and move the pointer off Pause, then confirm the pressed base background and border-color return. Click Pause again and move the pointer off Pause, then confirm it returns to `Pause`, `aria-pressed="false"`, base background `rgb(46, 48, 69)` and base border-color `rgb(74, 76, 107)`.
- Reduced motion: load with `prefers-reduced-motion: reduce` emulated and the pointer over the canvas away from the controls; confirm the initial `Play` button shows `aria-pressed="true"` and the pressed background `rgb(169, 138, 224)`, and the tick counter stays at `0`. Hover the pressed button and confirm background `rgb(185, 165, 234)`; press the mouse button down and confirm background `rgb(142, 112, 207)`; release the mouse button and move the pointer off the button, then confirm the pressed base background returns. Confirm the console shows zero errors.
- Scene backdrop at both sizes: confirm `canvas#scene` computed `background-image` is a `radial-gradient` containing `rgb(46, 48, 69)` and `rgb(27, 28, 41)`; the panel/canvas geometry and every control position and size stay unchanged from the E4 measurements.
- Save screenshots at `/tmp/opencode/e5/desktop.png` (960x540) and `/tmp/opencode/e5/phone.png` (390x844), and state what each shows: the labelled panel with muted readout labels and bright values, visible group separators, Pause and Reset controls, the radial canvas backdrop behind the cloth grid, particles and bodies, and the canvas as the larger region. These screenshots and checks evidence the observable behaviors named in the `UT` row (counters move, frame rate shows, Pause shows its pressed state, panel holds at phone width); the user-test suite itself is written when the `UT` phase is reached, not in E5.
- The user still judges final look and interaction feel in the user-test phase; agent checks measure only the computed values and geometry above.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `style.css` gives `.counter` muted `#a3a4b8` labels and `.counter output` primary `#ececf2` values with baseline alignment, keeping size and no-wrap.
- [ ] Every `button`, `select` and `input` has visible hover and active colors for the unpressed state, and `[aria-pressed="true"]` keeps the accent base with its own hover and active colors and no box-size change.
- [ ] `#scene` has the radial backdrop from `#2e3045` through `#232434` to `#1b1c29` behind the transparent cleared canvas.
- [ ] Every E4 layout, sizing, panel, focused outline and pressed-base contract is unchanged at both widths.
- [ ] No markup, script, renderer, world, media-query or test file changes; `index.html`, `js/app.js`, `js/main.js`, `js/render.js`, `js/world.js` and `check.mjs` are untouched.
- [ ] `js/app.js` line 1 stays the one-sentence header; `node check.mjs` prints `ok`.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 functions added and 0 deleted.
- [ ] Fast phase gate and the browser load gate pass with measured desktop and phone checks and screenshots saved; no slow gate.
- [ ] No `docs/` page changes are required; `docs/requirements.md` stays accurate and the item 5 rewrite remains in `docs-pass.md`.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase (E3) and detail it unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** the interface uses the muted-label readout, visible hover and active control responses plus the pressed accent on `[aria-pressed="true"]`, and the scene sits on a radial backdrop distinct from the panel at desktop and phone width; all E4 layout, sizing, accessibility and pressed-state contracts hold, the gates pass, and screenshots at both widths are saved for the user-test phase.
