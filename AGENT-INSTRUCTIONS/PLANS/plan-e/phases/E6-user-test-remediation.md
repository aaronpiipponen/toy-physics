## Phase E6 - User-test remediation

**Status:** active.
**Depends on:** E6r (done); with E1, E2, E4, E4r, E5, E3, E3r and UT done, and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-coding-done.md`.
**Scope:** Fix the approved user-test problems P1 to P4 from `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` on branch `plan-e` only: verify the layout at 390 by 844, 960 by 540 and 1280 by 720; reduce the branch world height by 24 CSS pixels and draw a floor band and floor line so the floor is visible and every body stays fully inside the canvas; hide panel groups that hold no controls with a selector-based `:has` rule; give constraint lines and particles distinct colors on the branch. Record the empty-group sentence in `README.md`. The release merge target and the removal of the branch colors at merge stay governed by E6r; this phase does not merge or pull another plan's code, and adds no camera, device-pixel ratio, caller clearing, `resizeWorld` call, `KIND_COLORS`, grab mark, `touch-action` or plan-c controls on branch `plan-e`.
**Gate level:** standard - bounded presentation and canvas-layout behavior with browser proofs at three viewports, no data, permission or security impact.
**Simplicity statement:** The branch floor band is one module-local constant, one `fillRect` and one moved floor line drawn from `world.height` and the full canvas height. The branch handles only the current three circle bodies and the current panel groups; it adds no clamp for a canvas shorter than the band, no JS toggle for empty groups, no alternate renderer path, no camera or DPR handling, and no legacy-format or defensive checks. No legacy code exists to delete.

**Current state (verified):**
- `js/main.js:16-17` runs `sizeCanvas()` and `let world = createWorld(SEED, canvas.width, canvas.height);`; `:20-23` `onReset()` runs `sizeCanvas()` and rebuilds with `canvas.width` and `canvas.height`; `:29-33` the resize listener sets `world.width = canvas.width` and `world.height = canvas.height`; `:62` the frame calls `drawWorld(ctx, world, canvas.width, canvas.height)`. `advanceClock`, `recordStepMs`, `stepStats`, `controller.update(world, stepStats.stepMs, fps)` are unchanged from E1 and E4r.
- `js/render.js:5-34` exports `drawWorld(ctx, world, width, height)`. It calls `ctx.clearRect(0, 0, width, height)` at line 6, draws the floor line at `height - 1` in `#a3a4b8` with `lineWidth` 2 at lines 7-12, draws constraints in `#ececf2` with `lineWidth` 1 at lines 13-20, draws every particle in `#a98ae0` with radius 3 when pinned and 2 otherwise at lines 21-26, and draws each body from `bodyOutline` in `MATERIALS[body.material].color` as a circle at lines 27-33. It has no `KIND_COLORS`, grab mark or camera argument.
- `js/bodies.js:4` holds `MATERIALS = { default: { color: "#ececf2" } }`; `js/bodies.js:36-47` `stepFallingBodies` clamps a circle's bottom to `world.height`; `js/world.js:110-124` `collideBodies` also clamps the bottom to `world.height`; `js/world.js:28-45` `createWorld(seed, width, height)` and the opening scene of three circles with radii 18, 14 and 22 plus the cloth patch stay unchanged.
- `style.css:20-36` sizes `.panel` to 24% with a 33% phone rule; `:44-50` has `.panel-group { display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid #4a4c6b; }`; `:69-107` holds control, hover, active, pressed and focus-visible rules; `:109-119` holds `.stage` and `#scene`. There is no `:has` rule, no `touch-action` rule and no transition or animation.
- `index.html:11-19` holds `section.readout` with six counters and a `Readout` label; `:20-22` the `tools` group holds only its label span; `:23-26` `toggles` holds `#pause-button`; `:27-30` `scenarios` holds `#reset-button`; `:31-33` `camera` holds only its label span; `:35-37` holds `main.stage` and `canvas#scene`.
- `README.md:42` is the "Panel controls and responsive layout" paragraph and has no sentence about a section that holds no controls; `:34` states the canvas draws the floor, constraints, particles and circles; `:69` states the scene is bounded by the floor and side walls.
- `check.mjs:1-142` holds the headless world, event, clock and accessible-name assertions; it imports no renderer or frame module and calls `createWorld(SEED, 960, 540)` directly, so its world heights are unaffected by `js/main.js` changes. `js/app.js` holds the six-counter `mountApp` controller and `js/clock.js` holds the clock and step statistics; neither changes.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` lists the approved problems: P1 the layout stories could not run at 390 by 844 and 960 by 540 and the desktop story ran at the 1280 by 720 tester viewport; P2 bodies are clipped at the bottom and no floor is visible; P3 Tools, Scenarios and Camera look empty or unfinished; P4 cloth particles and constraint lines share a color.
- `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` records no accepted reference element; the existing floor line and panel-group styling are the local references for these in-place edits.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E6r-shared-floor-band-camera-and-panel-contract.md` - the frozen branch contract: branch colors `#e0a458` constraints, `#a98ae0` particles, `#ececf2` bodies, `#3a3c5a` floor band, `#a3a4b8` floor line, background `#232434`; `FLOOR_BAND_HEIGHT = 24`; the branch keeps floor drawing in world coordinates at `world.height`; no camera, DPR, clearing, `resizeWorld`, `KIND_COLORS`, grab mark, `touch-action` or plan-c controls on branch `plan-e`.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-coding-done.md` - the shared target and branch behavior this phase must stay compatible with at the release merge.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` - approved problems P1 to P4 and the story viewports: 390 by 844 phone, 960 by 540 desktop, 1280 by 720 tester viewport.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` row E6 - move-on gate: browser checks at desktop and phone width and 1280 by 720 pass.
- `js/main.js`, `js/render.js`, `style.css`, `index.html`, `README.md` - exact current code and wording to edit.
- `js/world.js:92-137` and `js/bodies.js:36-47` - floor clamping uses `world.height` for both particles and bodies; `world.height` is the single authoritative floor.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - browser-load gate, `toy-physics-serve` lock and port `8912`; stop only the captured server PID.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - wording rules for the `README.md` sentence.

**Build plan:**

Reference elements (UI-BUILDING §1): the floor band and moved floor line extend the existing floor line drawing in `js/render.js`; the hidden-group rule extends the existing `section.panel-group` styling in `style.css`; the changed constraint color uses the existing constraint stroke path in `js/render.js`. No new DOM element, control, overlay, component, transition or animation is added.

1. `js/render.js`, `drawWorld(ctx, world, width, height)` (signature unchanged) - replace the clear-and-floor block at lines 6-12 with:
   ```js
   ctx.clearRect(0, 0, width, height);
   ctx.fillStyle = "#3a3c5a";
   ctx.fillRect(0, world.height, width, height - world.height);
   ctx.strokeStyle = "#a3a4b8";
   ctx.lineWidth = 2;
   ctx.beginPath();
   ctx.moveTo(0, world.height);
   ctx.lineTo(width, world.height);
   ctx.stroke();
   ```
   Keep `ctx.clearRect` on this branch (E6 adds no caller clearing). The band runs from `world.height` to the full canvas `height`; with `world.height = canvas.height - 24` it is 24 CSS pixels tall and sits below the floor line. Change the constraint stroke color at line 13 from `"#ececf2"` to `"#e0a458"`; keep `lineWidth` 1 and the constraint loop. Keep the particle fill `"#a98ae0"` and the pinned radius 3 / free radius 2 rule; keep bodies drawing from `bodyOutline` in `MATERIALS[body.material].color` as the existing circle draw. Keep the doc comment at line 4 as `/** Draw the floor, cloth constraints, particles and falling circles. */`. Do not add `KIND_COLORS`, a grab mark or camera handling.

2. `js/main.js` - add module-local `const FLOOR_BAND_HEIGHT = 24;` beside the canvas setup, after `const ctx = canvas.getContext("2d");` at line 8 and before `sizeCanvas();`; do not export it. Use it at the three world-height points:
   - line 17 initial build: `let world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);`
   - line 22 `onReset`: `world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);`
   - line 32 resize listener: `world.height = canvas.height - FLOOR_BAND_HEIGHT;` (keep `world.width = canvas.width;` at line 31).
   Keep the frame call at line 62 as `drawWorld(ctx, world, canvas.width, canvas.height)` with the full canvas height, so the band draws in the bottom 24 pixels of the canvas. Keep the E1 clock, step statistics, frame-rate sampling, Pause and Reset wiring unchanged. Do not add camera state, DPR sizing, `resizeWorld`, `KIND_COLORS`, `touch-action` or caller clearing.

3. `style.css` - add the selector-based hidden-empty-group rule immediately after the `.panel-group` rule at lines 44-50:
   ```css
   section.panel-group:not(:has(button, select, input)) {
     display: none;
   }
   ```
   On branch `plan-e` this hides the `tools` and `camera` groups, which hold only their label spans, and keeps the `toggles` and `scenarios` groups with Pause and Reset; `section.readout` is not a `panel-group` and stays shown. The rule names no group, control id or class and works by element (`button`, `select`, `input`) so controls added at the release merge show their group automatically. Do not change any existing `.panel`, `.panel-group`, `.readout`, counter, control, pressed or focus-visible rule, and add no transition or animation.

4. `README.md` - in the "Panel controls and responsive layout" paragraph at line 42, insert the exact sentence `A section that holds no controls is not shown.` after the first sentence and before `The Toggles section holds the Pause button...`. Keep the rest of the paragraph and file unchanged. The sentence is present-tense and true on the branch (Tools and Camera are hidden) and after the release merge (all four panel groups hold controls and are shown). Do not add or delete docs pages; `docs/requirements.md` and `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` stay unchanged.

5. No test files change. `check.mjs` stays as is; the presentation, floor band, hidden-group and color behavior is proven by the browser-load gate below.

**Callers / wiring to update:**
- `js/main.js:17,22,32` - the initial build, `onReset` and resize listener are the three product places that set world height; each uses `canvas.height - FLOOR_BAND_HEIGHT`.
- `js/main.js:62` - the sole product caller of `drawWorld`; keeps passing the full `canvas.width` and `canvas.height`, with no signature change.
- `js/render.js:29` - keeps using `MATERIALS[body.material].color` and `bodyOutline`; `js/bodies.js` and `js/world.js` are unchanged, and their floor collision already clamps bodies and particles at `world.height`.
- `style.css:44-50` - the existing `section.panel-group` selector extended; no JavaScript hides or shows a group.
- `index.html:20-33` - the four panel groups stay unchanged; Tools and Camera are hidden by CSS on the branch and shown automatically when plan-c adds controls at the release merge.
- `README.md:42` - the one wording edit; no code caller.

**Config / schema / migrations:**
- None. `FLOOR_BAND_HEIGHT` is a module-local layout constant in `js/main.js`, not a world setting, config key or schema field; no migration exists.
- Retained records and their named consumer/owner: none; no telemetry, log, receipt, hash or new stored field is added (REPO-RULES §0b).

**Touched files:**
<!-- touched-files:start -->
- `js/render.js` - changed: draw the 24 px floor band `#3a3c5a` below `world.height`, move the floor line to `world.height`, and change constraint lines to `#e0a458`.
- `js/main.js` - changed: add `FLOOR_BAND_HEIGHT = 24` and subtract it from the world height at initial build, reset and resize.
- `style.css` - changed: hide `section.panel-group` elements that hold no control through a `:has` rule.
- `README.md` - changed: add the sentence that a section holding no controls is not shown.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset; every asset path stays relative. All randomness stays in `js/rng.js` and simulation ticks stay fixed. No fluid simulation and no cloth self-collision (domain hard invariants §2 items 1 to 3).
- No camera, `js/camera.js`, device-pixel-ratio sizing, caller clearing, `resizeWorld` call, `KIND_COLORS`, grab mark, `touch-action` or plan-c controls on branch `plan-e`; do not pull, merge, rebase or cherry-pick plan-c or plan-d branch code. The release merge replaces the branch renderer and colors with the E6r target.
- Keep the branch renderer signature four-argument `drawWorld(ctx, world, width, height)` and keep `clearRect` in `drawWorld`; do not edit `js/world.js`, `js/bodies.js`, `js/clock.js`, `js/cloth.js`, `js/events.js`, `js/app.js`, `index.html`, `check.mjs`, `serve.py`, `docs/requirements.md` or `docs-pass.md`.
- Branch colors stay exactly constraints `#e0a458`, particles `#a98ae0`, bodies `#ececf2` via `MATERIALS`, floor band `#3a3c5a`, floor line `#a3a4b8`, background `#232434`. Do not special-case a body, radius or viewport to keep bodies visible; the reduced `world.height` is the single floor for drawing and collision.
- CSS stays selector-based: do not name a group, control id or class in the new rule, do not hide a group with JavaScript or by editing `index.html`, and add no transition or animation. Keep E2/E4/E5 panel width, control size, gap, focus, pressed and reduced-motion behavior unchanged.
- No new test functions, no checker, no timing assertion and no retained record; `check.mjs` stays unchanged (REPO-RULES §3a and §0b). The receipt reports zero functions added or deleted.
- `README.md` and code comments use current behavior only, with no plan or phase identifiers, history, future promises or review narration. Every asset path stays relative.
- Do not run the release, archive the plan, or advance `REL` in this phase; only the user's `/release` gate completes the release.

**Tests:**
- New/changed/deleted: none. No test function is added, changed or deleted; `check.mjs` stays unchanged. Zero new test functions are justified because the changed behavior is canvas drawing, panel visibility and frame height proven by the browser-load gate at three viewports, while `check.mjs` continues to cover the unchanged world, clock, event and accessible-name contracts (maximum 3 new test functions, not a quota; adapt existing tests first; REPO-RULES §3a).
- Fast gate: `node check.mjs` (prints `ok` and exits 0); `node --check` once for every file in `js/`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load gate required because `js/main.js`, `js/render.js`, `style.css` and the page changed. Hold `toy-physics-serve` before starting `python3 serve.py --port 8912` from the worktree with its own captured PID per `AGENT-INSTRUCTIONS/LOCAL/gates.md`, then open the page at 390 by 844, 960 by 540 and 1280 by 720, confirm zero console errors and advancing counters, verify P1 to P4 below, save and inspect a screenshot at each width under `/tmp/opencode/plan-e-e6-*.png`, stop only the captured server PID, confirm port 8912 no longer listens with `ss -ltn` or a failing `curl`, and release the lock. Agent generation gate not run: no agent model or generator file changed.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Start the static server at the `user-test.json` port 8912 from the worktree under the `toy-physics-serve` lock with its captured PID, open `http://127.0.0.1:8912/`, and check the page at 1280 by 720 (tester viewport), 960 by 540 (desktop story) and 390 by 844 (phone story). Resize the same open page among the three widths without reload once so the resize listener path runs, and return it to each width for a screenshot.
- Expected at every width: zero console errors; tick, step and fps counters move on their own; no horizontal scroll and no panel/canvas overlap with the canvas larger; panel width at most 24% on desktop widths and 33% at phone width; controls at least 40 px tall with at least 8 px gaps; labels and counters on one line without clipping or wrapping.
- Expected floor and bodies at every width: the floor band is 24 CSS pixels tall at the bottom of the canvas in `#3a3c5a` below the floor line `#a3a4b8` at `canvas CSS height - 24`; all three circles are fully inside the canvas above the floor line; the page background `#232434` is distinct from the band and floor line.
- Expected panel and colors at every width: the Tools and Camera sections are not displayed (no rendered box) and no displayed group is empty; Readout shows the six counters, Toggles holds Pause and Scenarios holds Reset; clicking Pause shows Play with its pressed state and stops the tick, clicking Play resumes, and clicking Reset returns the tick near zero; constraint lines are `#e0a458` and particle nodes are `#a98ae0`, distinct from each other, from `#ececf2` bodies, `#a3a4b8` floor line, `#3a3c5a` floor band and `#232434` background.
- Save and inspect a screenshot at each of the three widths under `/tmp/opencode/plan-e-e6-*.png`, then stop only the captured server PID and confirm the port no longer listens before releasing the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] P1: layout verified and screenshots inspected at 390 by 844, 960 by 540 and 1280 by 720, including one no-reload resize through the three widths, with zero console errors and moving counters.
- [ ] P2: the 24 CSS pixel floor band `#3a3c5a` and floor line `#a3a4b8` at `world.height` are visible and all three bodies stay fully inside the canvas at every width; `js/main.js` subtracts `FLOOR_BAND_HEIGHT` at initial build, `onReset` and resize.
- [ ] P3: Tools and Camera are hidden by `section.panel-group:not(:has(button, select, input))` and no displayed panel group looks empty; Readout, Toggles and Scenarios are unchanged.
- [ ] P4: constraints `#e0a458`, particles `#a98ae0`, bodies `#ececf2`, floor line `#a3a4b8`, floor band `#3a3c5a` and background `#232434` are pairwise distinct and visibly distinguishable in the browser at every width.
- [ ] E6r branch boundary held: only `js/main.js`, `js/render.js`, `style.css` and `README.md` changed; no camera, DPR, clearing, `resizeWorld`, `KIND_COLORS`, grab mark, `touch-action`, plan-c controls, test change, new test function or retained record was added.
- [ ] `README.md:42` has the sentence `A section that holds no controls is not shown.`; `docs/requirements.md` and `docs-pass.md` are unchanged and no docs page refers to a plan.
- [ ] Named tests pass: `check.mjs` stays unchanged; fast phase gate commands and the browser-load gate pass; slow gate `none`.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports zero functions added and deleted. Any line counts are observations, not gates.
- [ ] Safety commit made on branch `plan-e`; no merge, rebase or cherry-pick onto or from another plan branch.
- [ ] Revision-bound verification receipt exists for the committed tested head; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/E6-user-test-remediation.md` (frozen contract only) and flip the `full-plan.md` E6 row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next plan row is `REL`, which is the user-run release gate with no phase document; report the plan ready for the release and do not detail a phase document for `REL`.

**Exit:** P1 to P4 are fixed on branch `plan-e` within the E6r branch boundary, with fast gates green and browser checks and screenshots passing at 390 by 844, 960 by 540 and 1280 by 720; `E6` is ready to compress to `phases/done/` and flip to `done`, leaving `REL` ready for the user's `/release`.
