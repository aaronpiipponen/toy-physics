## Phase E6 - User-test remediation

**Status:** active.
**Depends on:** UT (done), E3r (done), E5 (done), E4r (done), E4 (done), E3 (done), E2 and E1 (done).
**Scope:** fix the four approved user-test problems P1 to P4 on branch `plan-e`: verify the layout and presentation in an agent browser at `390x844`, `960x540` and `1280x720`, reserve a visible floor band inside the canvas so bodies are not clipped at the bottom edge, hide panel groups that hold no controls on this branch by selector, and give constraints, particles, bodies and the floor distinct colors. No new controls, scene content or simulation behavior.
**Gate level:** standard - bounded presentation and canvas-layout changes with no schema, data, security or controller change.
**Simplicity statement:** The phase adds no new scene objects, tools, camera or scenario controls, no resize debounce, no device-pixel-ratio or camera transform, no fallback for browsers without `:has`, and no test functions. It deletes no legacy code. Viewports shorter than the 24 px floor band are not handled because no supported viewport is that short.

**Current state (verified):**
- `index.html` - `<section class="panel" aria-label="Controls">` holds `section.readout` with the `Readout` label and six counters, then four `section.panel-group` elements in the order `tools`, `toggles`, `scenarios`, `camera`, each with a first-child `<span class="panel-label" aria-hidden="true">`. The `tools` and `camera` groups contain only that label because plan-c's controls arrive at the release merge. `toggles` holds `#pause-button`, and `scenarios` holds `#reset-button`. `main.stage` holds `canvas#scene`.
- `style.css` - `.panel` is `flex: 0 0 24%`, column flex, `gap: 12px`, `padding: 10px 12px`, `border-right: 1px solid #4a4c6b`, `background: #1c1d2b`, `overflow-y: auto`, and at `max-width: 600px` uses `flex-basis: 33%; padding: 8px 6px`. `.panel-group` is a column flex container with `gap: 8px`, `padding-top: 10px` and `border-top: 1px solid #4a4c6b`. No rule hides a group with no controls, so `tools` and `camera` render as bare headings and dividers.
- `js/main.js` - `sizeCanvas()` sets `canvas.width` and `canvas.height` from `canvas.getBoundingClientRect()`. Initial `createWorld(SEED, canvas.width, canvas.height)`, the `hooks.onReset` handler and the `resize` listener all use the full canvas height as `world.height`. The frame loop calls `drawWorld(ctx, world, canvas.width, canvas.height)`.
- `js/world.js` - `createWorld(seed, width, height)` stores `world.height` as the floor and wall bound; `collideParticles` clamps particles and `js/bodies.js` `stepFallingBodies` plus `js/world.js` `collideBodies` clamp bodies to `world.height`. `createOpeningState` places a 10 by 6 cloth patch at `{ x: 120, y: 60 }` with spacing 28 and falling circles at `{ x: 200, y: 80 }`, `{ x: 320, y: 40 }` and `{ x: 420, y: 120 }`. This plan does not edit `js/world.js`.
- `js/render.js` - `drawWorld(ctx, world, width, height)` clears the canvas, draws the floor line at `y = height - 1` with `strokeStyle "#a3a4b8"` and `lineWidth 2`, draws constraints with `strokeStyle "#ececf2"` and `lineWidth 1`, draws particles with `fillStyle "#a98ae0"` and radius 3 when pinned or 2 otherwise, then draws each body circle with `MATERIALS[body.material].color`. Because the floor is at the canvas bottom edge, resting bodies touch that edge and the floor line is only the last two pixel rows.
- `js/bodies.js` - `MATERIALS` has only `default: { color: "#ececf2" }`. Bodies are clamped to `world.height`, so a body resting at the floor is tangent to the canvas bottom edge whenever `world.height` equals `canvas.height`.
- `README.md` - the `Panel controls and responsive layout` section states the panel groups the `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera` sections with a label on each group. After hiding empty groups on this branch, that sentence needs the present-tense empty-group rule.
- `check.mjs` - one script with the E1 clock, cap and rolling-mean assertions plus the E3r accessible-name scan over `index.html`. It reads controls by tag and labels by `for`, so hiding a group in CSS does not affect it.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - the E6 row is `active` before REL; the E6 row's `Phase file` cell is filled by this detail.

**Read first (do not invent):**
- `docs/requirements.md` - items 35, 38, 39, 40, 64, 65 and 71: visible control state, labelled panel groups, distinct scene colors, resize bounds, panel proportions and control sizes, minimum text sizes, and overall finished presentation.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - binding design rules, starting seams, E5 presentation scope and the E6 and REL rows.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` - approved problems P1 to P4 and the story expectations they cite.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E2-responsive-layout-and-accessibility.md`, `E4-grouped-panel-and-visible-control-states.md`, `E4r-controller-shape-resolution.md`, `E5-finished-presentation-at-desktop-and-phone-width.md`, `E3-documentation-and-release-polish.md` and `E3r-shared-controller-panel-and-check-contract.md` - frozen presentation, controller, accessible-name and documentation contracts preserved here.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md` and `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - merge-target controller, markup, CSS and renderer contracts for plan-c and plan-d.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - fast gate, browser-load gate, port `8912`, and the `toy-physics-serve` lock and captured-PID server rule.
- `AGENT-INSTRUCTIONS/BUILDING/UI-BUILDING.md` - objective browser proof rules for visible elements.
- `index.html`, `style.css`, `js/main.js`, `js/render.js`, `js/bodies.js`, `js/world.js`, `check.mjs`, `README.md`, `serve.py` - current source and contract above.

**Build plan:**
1. `style.css`, after the `.panel-group` rule - add the selector rule `section.panel-group:not(:has(button, select, input)) { display: none; }`. It hides `tools` and `camera` on this branch because each holds only a `.panel-label` span. It keeps `toggles` and `scenarios` visible because each holds a `button`, and keeps `readout` visible because `.readout` is not a `section.panel-group`. Once plan-c adds `data-tool` and `data-camera-action` buttons or plan-d adds `select` and `input` controls at the release merge, those groups match automatically with no markup or CSS change. The selector names no group, control id or control class.
2. `js/main.js`, top-level constant beside the canvas setup - add `const FLOOR_BAND_HEIGHT = 24;` with the doc comment stating it is the height in CSS pixels of the floor band below the world floor. Use `canvas.height - FLOOR_BAND_HEIGHT` as the world height in three places: initial `createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT)`, the `onReset` handler's `createWorld` call, and the `resize` handler's `world.height = canvas.height - FLOOR_BAND_HEIGHT;`. Keep `world.width = canvas.width`, `sizeCanvas()`, the clock, step statistics, frame-rate sampling, controller calls and `queueFrame` unchanged.
3. `js/render.js`, `drawWorld(ctx, world, width, height)` - keep the signature. After `clearRect`, fill the floor band with `ctx.fillStyle = "#3a3c5a"; ctx.fillRect(0, world.height, width, height - world.height);`. Draw the floor line at `world.height` with `ctx.strokeStyle = "#a3a4b8"`, `ctx.lineWidth = 2`, `ctx.beginPath()`, `ctx.moveTo(0, world.height)`, `ctx.lineTo(width, world.height)`, `ctx.stroke()`. Set the constraint stroke to `"#e0a458"` with `lineWidth = 1` and keep the constraint loop. Keep the particle fill `"#a98ae0"` and the radius 3 pinned or 2 free arcs. Keep the body fill `MATERIALS[body.material].color` (`"#ececf2"` for the default material from `js/bodies.js`). The resulting distinct colors are canvas background `#232434` from `body`, floor band `#3a3c5a`, floor line `#a3a4b8`, constraints `#e0a458`, particles `#a98ae0`, and bodies `#ececf2`.
4. `README.md`, `Panel controls and responsive layout` - replace the first sentence with present-tense wording that says the panel groups its sections with a label on each group and visible separation between groups, and that a panel group holding no controls is not shown. Keep the `Toggles` Pause, `Scenarios` Reset, hover/active/focus/pressed and 40 px control facts. Wording follows `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
5. Release-merge note, no edit on this branch - `js/render.js` overlaps plan-c's `drawWorld(ctx, world, viewport.width, viewport.height, camera)` camera and device-pixel-ratio drawing: keep the floor band fill, floor line at `world.height`, and the four distinct scene colors in the merged renderer. `js/main.js` overlaps plan-c's `sizeCanvas()` returning `{ width, height, dpr }` and `resizeWorld`: keep `world.height = viewport.height - FLOOR_BAND_HEIGHT` on build, reset and resize. `style.css` `:has` rule applies unchanged to plan-c and plan-d controls. `index.html` is not edited here, so the merged markup keeps the E4 group labels and plan-c/plan-d controls.

**Callers / wiring to update:**
- `js/main.js` initial `createWorld` call - pass `canvas.height - FLOOR_BAND_HEIGHT` instead of `canvas.height`.
- `js/main.js` `onReset` hook - pass `canvas.height - FLOOR_BAND_HEIGHT` instead of `canvas.height`.
- `js/main.js` `resize` listener - set `world.height = canvas.height - FLOOR_BAND_HEIGHT` instead of `canvas.height`.
- `js/render.js` `drawWorld` - no signature change; `js/main.js` frame call stays `drawWorld(ctx, world, canvas.width, canvas.height)`.
- `style.css` selector - consumed by the browser on `section.panel-group` elements; plan-c and plan-d add controls into `tools`, `camera` and `scenarios` at merge, so no `js/app.js`, `index.html`, `js/world.js` or `js/bodies.js` change.
- `docs/requirements.md` - unchanged; items 38 and 39 are the target behavior of the finished merged playground and item 68 is verified after the final merge.

**Config / schema / migrations:**
- none.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: hide `section.panel-group` elements that hold no `button`, `select` or `input` by selector.
- `js/main.js` - changed: add the 24 px `FLOOR_BAND_HEIGHT` floor margin to initial world, reset and resize world height.
- `js/render.js` - changed: draw the floor band and floor line at `world.height` and use distinct constraint, particle, body and floor colors.
- `README.md` - changed: state that a panel group with no controls is not shown.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Preserve E4/E5 selectors and values: `.panel` width ratio at most one quarter desktop and one third phone, canvas larger than panel, controls at least 40 px tall with at least 8 px gaps, labels 13 px and counters 15 px non-wrapping, `.panel-group` label-first-child markup, `[aria-pressed="true"]` pressed state, hover and active feedback, focus-visible `2px solid #a98ae0` outline with `outline-offset: 2px`.
- Preserve E2, E4r and E3r: accessible names and control wiring, reduced-motion initial pause through the one paused path, `mountApp` returning `{ update, setPaused, setSelectedTool }`, `check.mjs` accessible-name scan, and the shared controller, state, markup and check contracts.
- Presentation stays selector-based: hide groups only with `section.panel-group:not(:has(button, select, input))`; never name a control id, class or `data-group` value in CSS and never hide a group by JavaScript.
- Do not add controls, placeholder text, empty boxes, scenario tools, camera tools, new preset data or scene objects. Do not change `index.html`, `js/app.js`, `js/world.js`, `js/bodies.js`, `js/cloth.js`, `js/events.js`, `js/rng.js`, `js/vec2.js`, `js/clock.js`, `check.mjs`, `serve.py` or `docs/requirements.md`.
- No new test function, test suite, checker, timing assertion or retained record. `check.mjs` stays unchanged.
- No build step, backend, dependency, external asset or absolute path. Every asset path stays relative.
- No edit to the tester harness or user-test files; the user test is closed and is not retried. Do not lower or reinterpret the P1 browser verification.
- No permanent comment or README text names a plan, phase, problem id or history.
- No speculative fallback, resize debounce, device-pixel-ratio handling or camera transform in this phase.
- Commit only the touched files on branch `plan-e`; never commit to `main`.

**Tests:**
- New/changed/deleted: none. Zero new test functions; `check.mjs` unchanged. Browser checks prove the presentation and layout behavior.
- Fast gate: `node check.mjs` (prints `ok`, exits 0); `node --check` once for each `js/` file after the change; `python3 -m py_compile serve.py`; `git diff --check`; re-read the changed `README.md` wording against the style guide.
- Conditional gates: **Browser load** required because `style.css`, `js/main.js` and `js/render.js` changed. Take the `toy-physics-serve` lock, serve the worktree root with `python3 serve.py --port 8912` with the PID captured by the start command, open the page at `390x844`, `960x540` and `1280x720`, confirm zero console errors, and stop only the captured PID, confirm port `8912` no longer listens, and release the lock. **Agent generation** is not run because no agent model or generator file changed.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- The browser-load gate is the acceptance evidence. Under the `toy-physics-serve` lock on `http://127.0.0.1:8912/` with the server PID captured by the start command, for each viewport `390x844`, `960x540` and `1280x720`:
  1. Open the page, let the simulation run at least two seconds, and confirm zero console and page errors, document scroll width no greater than viewport width and no vertical scroll, panel left and canvas right with no overlap, panel width ratio at most `1/3` at `390x844` and at most `1/4` at the desktop widths, and canvas area larger than panel area.
  2. Confirm Readout, Toggles and Scenarios are visibly shown, Tools and Camera are hidden with no visible heading or divider for them, Toggles shows `Pause`, Scenarios shows `Reset`, and no displayed group is empty-looking. Confirm every visible label and counter is on one line inside the panel with no overflow and computed sizes at least 12 px, every visible control fits inside the panel and is at least 40 px tall with at least 8 px gaps and no overlaps, and Tab focus outlines stay inside the panel. Confirm at `390x844` that reduced motion starts the page paused with `Play` and `aria-pressed="true"`.
  3. Confirm the scene colors measured from the canvas or computed drawing values are distinct: background `#232434`, floor band `#3a3c5a`, floor line `#a3a4b8`, constraints `#e0a458`, particles `#a98ae0`, bodies `#ececf2`. Confirm the floor band and floor line are visible above the canvas bottom with about a 24 px band, and after the bodies settle every body is fully inside the canvas above the bottom edge with no clipping.
  4. Save one screenshot per viewport, inspect each, and state in the closing report what it shows and the measured values from steps 1 to 3. Stop the captured server PID, confirm port `8912` no longer listens, and release the lock.
- Do not rerun or retry the closed user test and do not edit the tester harness.

**Completion checklist (gate):**
- [ ] Gate level `standard` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `style.css` hides empty `section.panel-group` elements by the selector rule; Tools and Camera are hidden on this branch and Scenarios and Toggles remain visible with Reset and Pause.
- [ ] `js/main.js` reserves the 24 px floor band on initial build, reset and resize; `js/render.js` draws the floor band and line at `world.height` and uses distinct floor, constraint, particle and body colors.
- [ ] Browser-load gate at `390x844`, `960x540` and `1280x720` passes all Acceptance test measurements with zero console errors, inspected screenshots, captured-PID server stop, port closed and lock released.
- [ ] E2, E4, E4r, E5, E3 and E3r presentation, controller, accessibility, check and README contracts hold; no new test function; `check.mjs` unchanged; touched files limited to `style.css`, `js/main.js`, `js/render.js` and `README.md`.
- [ ] Fast phase gate passes; slow gate none.
- [ ] `README.md` wording is accurate for the empty-group selector behavior and follows the documentation style guide; no `docs/` page other than `README.md` is stale or wrong.
- [ ] Safety commit on branch `plan-e`; revision-bound verification receipt matches the current tested head.
- [ ] On passing evidence: compress this file into `phases/done/E6-user-test-remediation.md` (frozen contract only) and flip the E6 row in `full-plan.md` to `done`; leave REL `ready` for the release stage, which is not detailed or started by this phase.

**Exit:** Approved user-test problems P1 to P4 are fixed on branch `plan-e`: the layout and presentation are verified in an agent browser at `390x844`, `960x540` and `1280x720`; the canvas shows a visible floor band and line with every body fully inside the canvas; no displayed panel group is empty-looking; constraints, particles, bodies and the floor have distinct colors; the fast gate and browser-load gate pass; E6 is compressed to `phases/done/` and its status row is `done`.
