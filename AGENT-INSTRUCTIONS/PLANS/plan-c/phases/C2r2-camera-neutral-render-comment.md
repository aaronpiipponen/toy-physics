## Phase C2r2 - Camera-neutral render comment

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`, which gives `js/render.js` its `drawWorld` function and doc comment) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-C2.md` (rule 3).
**Scope:** Change only the `drawWorld` doc comment in `js/render.js` to the camera-neutral wording `/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark. */` with no behavior change. Do not change the function signature or body, `KIND_COLORS`, `traceOutline`, `js/main.js`, `check.mjs`, `docs/`, `README.md` or any other file. No test function or documentation page is added.
**Gate level:** minimal - one doc-comment wording change in a source file with no runtime behavior change, no durable state, configuration or security seam.
**Simplicity statement:** This phase changes one comment line only. It does not add a camera transform or parameter to `drawWorld` and does not change colors, geometry, drawing order, imports or callers. An unknown outline kind still throws through the existing `traceOutline` code. No legacy or defensive code is deleted.

**Current state (verified):**
- `js/render.js` - line 1 is the header `// Canvas drawing of the world state.`. Line 28 above `export function drawWorld(ctx, world, width, height)` on line 29 is currently `/** Draw the floor, cloth constraints, particles, falling bodies and the grabbed target mark. */`. The function draws the floor at `height - 1`, every constraint in `world.constraints` in `KIND_COLORS.constraint`, every particle in `KIND_COLORS.pinnedParticle` or `KIND_COLORS.freeParticle`, every body in `world.bodies` from `bodyOutline` in `MATERIALS[body.material].color`, and the grabbed target mark when `world.grab !== null`. Its loop covers every constraint kind and every body kind, so "cloth constraints" and "falling bodies" understate the drawing. No camera transform exists in `js/render.js` on this branch.
- `js/main.js` - line 54 calls `drawWorld(ctx, world, canvas.width, canvas.height)`; its only caller, unchanged.
- `check.mjs` - line 8 imports `KIND_COLORS` from `./js/render.js`; no assertion reads the doc comment and no assertion changes.
- `docs/requirements.md` - items 29, 39 and 40 cover rendering, kind and material colors, and resize; no documentation page changes in this phase. `docs/interaction.md` does not exist and `docs/` holds only `requirements.md`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-C2.md` - rule 3 gives the exact `drawWorld` doc-comment wording.
- `js/render.js` - header, `KIND_COLORS`, `traceOutline`, the `drawWorld` doc comment on line 28 and the function on line 29.
- `js/main.js` - the `drawWorld` call on line 54.
- `check.mjs` - the `KIND_COLORS` import on line 8 and the baseline assertions.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - doc-comment wording rules.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast gate for a documentation-only change and the browser load conditional gate triggered by a changed `js/` module.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the port for the browser load gate.

**Build plan:**
1. `js/render.js`, `drawWorld` doc comment (line 28) - replace `/** Draw the floor, cloth constraints, particles, falling bodies and the grabbed target mark. */` with `/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark. */`. Leave the header, imports, `KIND_COLORS`, `traceOutline` and the `drawWorld(ctx, world, width, height)` signature and body byte-for-byte unchanged.
2. No other source, test, style or documentation file changes. `check.mjs` is not edited on this branch.

**Callers / wiring to update:**
- `js/main.js:54` - calls `drawWorld(ctx, world, canvas.width, canvas.height)`; signature and behavior unchanged, no edit.
- `check.mjs:8` - imports `KIND_COLORS`; no edit.
- No other module imports `js/render.js`.

**Config / schema / migrations:**
- None. No configuration key, persisted field, migration or generated file is added. Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- `js/render.js` - changed: `drawWorld` doc comment on line 28 changes to the camera-neutral wording; no code, signature or behavior change.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Change only the `drawWorld` doc comment line in `js/render.js`. Do not change any code, signature, color, geometry, drawing order, import or header in `js/render.js`, and do not add a camera parameter or transform on this branch.
- Do not edit `check.mjs`, `js/main.js`, `js/app.js`, `js/interaction.js`, `js/camera.js`, `js/events.js`, `js/bodies.js`, `js/world.js`, `js/cloth.js`, `index.html`, `style.css`, `docs/`, `README.md` or any other file.
- No new test function and no documentation page; `check.mjs` stays unchanged.
- The comment states current behavior only and names no plan, phase or history, following `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
- No build step, backend, dependency, external asset or absolute path.

**Tests:**
- New/changed/deleted: none. `check.mjs` is not changed and no test function is added.
- Fast gate: re-read `js/render.js` and run `git diff --check` (documentation-only change per `AGENT-INSTRUCTIONS/LOCAL/gates.md`).
- Conditional gates: browser load, because `js/render.js` is a `js/` module that changed, per the conditional-gate table in `AGENT-INSTRUCTIONS/LOCAL/gates.md`; serve the root on port 8912 (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) under the `toy-physics-serve` lock, open the page at desktop and phone widths, confirm the counters move with zero console errors and look at a screenshot at each width.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Re-read `js/render.js` line 28 and confirm it is exactly `/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark. */` and that the line above `export function drawWorld(ctx, world, width, height)` is the only changed line (`git diff -- js/render.js`).
- Run `git diff --check` and confirm it prints nothing.
- Confirm `git status` shows only `js/render.js` changed in the code tree and no `docs/`, `check.mjs` or `README.md` change.
- Run the browser load gate: serve the root from the plan-c worktree on port 8912 (the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) with `python3 serve.py --port 8912` while holding the `toy-physics-serve` lock, and stop only the PID that command started while holding the lock. At desktop width open the page, confirm the counters move and the console carries no error, and look at a screenshot. At phone width confirm the page loads, the counters move and the console carries no error, and look at a screenshot.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `js/render.js` line 28 carries the exact camera-neutral doc comment and no other line of `js/render.js` changed; `drawWorld(ctx, world, width, height)` behavior, colors and geometry are unchanged.
- [ ] `check.mjs`, `js/main.js`, `docs/` and `README.md` are unchanged; zero test functions added.
- [ ] Changed-file reread, `git diff --check` and the browser load gate pass at desktop and phone widths with zero console errors.
- [ ] Safety commit on branch `plan-c` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/C2r2-camera-neutral-render-comment.md` (frozen contract only) and flip the `full-plan.md` status row C2r2 to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session and handles the next row after C2r2 (C2 freshly detailed from current code).

**Exit:** the `drawWorld` doc comment in `js/render.js` reads the camera-neutral wording, with no behavior, signature, test or documentation change elsewhere.
