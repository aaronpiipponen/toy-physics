## Phase C3r - Shared check and palette conformance

**Status:** active.
**Depends on:** C2 (`phases/done/C2-tools-camera-and-touch.md`).
**Scope:** no-code conformance phase. Confirm that plan-c's branch files at C2 head `52b218a` and plan-c's side of the C3 assignment match `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` sections 1 to 5, and confirm that the release merge-resolution pass owns the `check.mjs` assertion-block merge, the palette conformance of later plan-b B3 `MATERIALS` entries against plan-c's colors, and the combination of plan-c's `resizeWorld` with plan-b B3's generalized `collideBodies`. Write no branch file, test, doc or commit. Do not write plan-b's resolution phase or edit plan-b plan files or status table; plan-b writes its own `B2r.1` phase.
**Gate level:** minimal - no branch file or runtime behavior changes; confirming verified branch files and the C3 assignment against the shared design cannot affect runtime behavior.
**Simplicity statement:** this phase adds no code, no test, no doc and no check script. It reports a mismatch to the orchestrator instead of editing the branch or the shared design. It adds no new mechanism and deletes no legacy or defensive code.

**Current state (verified):**
- The plan-c worktree is on branch `plan-c` at `52b218a` with a clean working tree. `js/trails.js`, `docs/interaction.md`, `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` and `js/rope.js` are absent.
- `js/render.js` - exports `BACKGROUND_COLOR = "#232434"`, `KIND_COLORS = { constraint: "#f4d35e", pinnedParticle: "#ff5c8a", freeParticle: "#5cc8ff" }`, `GRABBED_MARK_COLOR = "#a98ae0"` and `drawWorld(ctx, world, width, height, camera)`. It draws the background in CSS pixels, applies the camera transform, draws the floor, constraints, particles, bodies through `traceOutline(ctx, outline)` and the grabbed mark. `TRAIL_COLOR` and `COLLISION_SHAPE_COLOR` do not exist yet; C3 adds them.
- `js/world.js` - `settings` is `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }`. `createOpeningState` builds one 10x6 cloth patch and three `makeFallingCircle` bodies. `stepWorld(world)` runs two substeps of `integrateParticles`, `pullGrab`, `stepFallingBodies(world, dt)`, `solveClothConstraints`, `collideParticles` and `collideBodies`. `resizeWorld(world, width, height)` sets `world.width` and `world.height` in CSS pixels without scaling positions and clamps particles and bodies through `collideParticles` and `collideBodies`. `collideBodies` is circle-only and uses `body.radius`.
- `js/bodies.js` - `MATERIALS = { default: { color: "#ececf2" } }`; `makeFallingCircle`, circle-only `bodyOutline`, `wakeBody` and `stepFallingBodies`. Plan-c does not edit this file; the material table stays the default entry through C3.
- `js/vec2.js` - exports `add`, `sub`, `scale`, `dot`, `length` and `distance`; no cross-product helper. Plan-c does not edit this file.
- `check.mjs` - imports `createRng` from `./js/rng.js`, `{ createWorld, stepWorld, resizeWorld, SEED }` from `./js/world.js`, the side-effect `import "./js/cloth.js";`, `{ bodyOutline, MATERIALS }` from `./js/bodies.js`, `{ recordEvent, applyEvent }` from `./js/events.js`, the interaction exports, the camera exports and `{ KIND_COLORS, BACKGROUND_COLOR }` from `./js/render.js`. Its color check maps `Object.values(MATERIALS)` to each material's `color` and checks every value with `KIND_COLORS` and `BACKGROUND_COLOR` for six-digit hex and pairwise distinctness. It carries the C1/C2 assertions and no trail assertions yet; `GRABBED_MARK_COLOR` is not in the color check yet.
- `js/app.js`, `js/main.js`, `js/interaction.js`, `index.html` and `style.css` - at their C2 state: four tool buttons and six camera buttons wired through `mountApp` hooks, `createPointerTools` recording `grab`, `move`, `release`, `addBody`, `addCloth` and `erase` through `recordEvent`, `drawWorld(ctx, world, viewWidth, viewHeight, camera)` called with the DPR transform set first, and no toggle buttons, trails or keyboard controls yet.
- Plan-c's held C3 phase `phases/C3-trails-toggles-and-keyboard-control.md` assigns: create `js/trails.js`; edit `js/interaction.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css` and `check.mjs`; create `docs/interaction.md`; add `TRAIL_COLOR = "#7ee787"` and `COLLISION_SHAPE_COLOR = "#ff9f43"`; keep the side-effect cloth import and the C1/C2 assertions; and add trail assertions and the `GRABBED_MARK_COLOR`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR` values to the existing color check.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` sections 1, 2 and 4 assign plan-c's side of the code and check work and the release merge-resolution ownership. Section 3 assigns `resizeWorld` to plan-c C2 and the polygon-capable `collideBodies` to plan-b B3 and the combination to the release merge-resolution pass.
- The plan-c status table marks C3r active directly before C3, and C3 is `planned` with its `Phase file` cleared. C3 is re-detailed fresh after this conformance phase citing this design and `plan-a-A2+plan-b-B2.md`.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-B2+plan-c-coding-done.md` - sections 1 to 5 define the `check.mjs` merge, drawing palette and `MATERIALS` rules, `resizeWorld` and `collideBodies` ownership, branch assignments and resolution phases.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-A2+plan-b-B2.md` - sections 1, 2, 4, 5 and 6 define the shared step-core target shape, the untouched `js/vec2.js`, the `check.mjs` merge rules and branch assignments that remain in force.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - status table, binding design rules, starting state and scoped phases.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/scope.md` - branch `plan-c`, commit and shared-file fence.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C3-trails-toggles-and-keyboard-control.md` - the held C3 phase contract being confirmed.
- `phases/done/C1-canvas-presentation-and-drag-interaction.md` and `phases/done/C2-tools-camera-and-touch.md` - frozen contract for the palette, pointer tools, camera and `resizeWorld`.
- `js/render.js`, `js/world.js`, `js/bodies.js`, `js/vec2.js`, `js/main.js`, `js/app.js`, `js/interaction.js`, `index.html`, `style.css` - current branch state.
- `check.mjs` - current imports, assertion blocks, local names and color check.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - fast phase gate commands and conditional gate table.

**Build plan:**
1. Confirm the plan-c branch baseline. In the plan-c worktree run `git rev-parse --short HEAD` and confirm `52b218a`, and run `git status --porcelain` and confirm an empty result. Confirm `js/trails.js`, `docs/interaction.md`, `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` and `js/rope.js` are absent and that `js/render.js`, `js/world.js`, `js/bodies.js`, `js/vec2.js`, `js/app.js`, `js/main.js`, `js/interaction.js`, `index.html`, `style.css` and `check.mjs` match the Current state bullets. On any mismatch, stop and report the mismatch to the orchestrator without changing the branch.
2. Confirm plan-c's side of the shared design from `plan-b-B2+plan-c-coding-done.md` sections 1, 2 and 4 and the held C3 phase contract:
   - C3 edits `js/trails.js` (create), `js/interaction.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css`, `check.mjs` and `docs/interaction.md` (create). It does not edit `js/bodies.js`, `js/world.js` or `js/vec2.js`, does not add `js/spatial-hash.js`, `js/narrowphase.js`, polygon drawing, `makePolygonBody` or any plan-b assertion, and does not merge, edit or remove plan-b assertions.
   - `js/render.js` keeps the released palette values `BACKGROUND_COLOR = "#232434"`, `KIND_COLORS = { constraint: "#f4d35e", pinnedParticle: "#ff5c8a", freeParticle: "#5cc8ff" }` and `GRABBED_MARK_COLOR = "#a98ae0"`, and C3 adds `TRAIL_COLOR = "#7ee787"` and `COLLISION_SHAPE_COLOR = "#ff9f43"` with doc comments. Plan-c adds no material entries; `MATERIALS` stays `{ default: { color: "#ececf2" } }`.
   - `check.mjs` keeps the side-effect `import "./js/cloth.js";` and the C1/C2 assertions until the release merge. C3 adds trail assertions with names local to its block (`trails` and trail check variables) and adds `GRABBED_MARK_COLOR`, `TRAIL_COLOR` and `COLLISION_SHAPE_COLOR` to the existing six-digit hex and pairwise-distinct color check, which maps `Object.values(MATERIALS)` to each material's color so every material entry is checked dynamically against every plan-c color. No top-level helper or loop variable is shared with plan-b's blocks. The headless check additions are those trail and extended drawing-color assertions only: the keyboard controls are DOM listeners in `js/app.js` (`document` keydown) and `js/interaction.js` (`canvas.ownerDocument` keydown), proven by C3's browser load gate, and shared design section 1 names the merged plan-c assertion block as trails and the extended drawing-color check.
   - `js/world.js` `resizeWorld(world, width, height)` stays as C2 owns it: it sets `world.width` and `world.height` in CSS pixels without scaling positions and clamps particles and bodies through `collideParticles` and `collideBodies`. `collideBodies` stays circle-only on plan-c's branch; it is not changed in C3.
   If the held C3 contract or the branch files disagree with any of these points, stop and report the mismatch to the orchestrator without editing files.
3. Confirm the release merge-resolution ownership from `plan-b-B2+plan-c-coding-done.md` sections 1 to 4 and `plan-a-A2+plan-b-B2.md` sections 4 and 5:
   - `check.mjs` merge: the release merge-resolution pass keeps every assertion block from plan-c C3 (trails and the extended drawing-color check) and from plan-b B2 and B3 with unique top-level local names, and builds one merged import list as the de-duplicated union of live imports: one bodies import `{ bodyOutline, makeFallingCircle, makePolygonBody, MATERIALS }` (plan-c's color check reads `MATERIALS` to map each material's color), one import from each of `js/world.js`, `js/events.js`, `js/rng.js`, `js/interaction.js`, `js/camera.js`, `js/render.js`, `js/trails.js`, `js/spatial-hash.js` and `js/narrowphase.js`, plus any other live imports from other plans' assertion blocks as their own shared designs settle, and no side-effect `import "./js/cloth.js";`. Neither branch edits the other's assertions, merges the script or drops the other's assertions before the release merge.
   - Palette and `MATERIALS`: plan-c owns the drawing-color contract in `js/render.js`. Plan-b B2 adds no materials. Plan-b B3 adds its `MATERIALS` entries in `js/bodies.js`, each a six-digit hex value distinct from the background, every `KIND_COLORS` value, `GRABBED_MARK_COLOR`, `TRAIL_COLOR`, `COLLISION_SHAPE_COLOR` and every other material color, with the starting `default` color `#ececf2`. Plan-c's merged `check.mjs` remains authoritative for the whole `MATERIALS` table and checks every material against all listed plan-c colors dynamically, so a new plan-b B3 material needs no new plan-c renderer check. Plan-b's own branch check verifies its branch materials against the background and each other.
   - `js/world.js`: plan-b B2 does not edit `js/world.js`. Plan-b B3 owns generalizing `collideBodies(world)` so it clamps both circle and polygon bodies inside `world.width` and `world.height` through `bodyOutline`, keeping the same `collideBodies(world)` signature, using `world.width` and `world.height` directly, not depending on `body.radius` for polygons and adding no second resize path. The release merge combines plan-c's `resizeWorld` with plan-b B3's generalized `collideBodies`, so `resizeWorld` then works for polygon bodies without a branch-local copy. Neither branch edits the other's side before the release merge. The step order and all other plan-a+plan-b shared step-core rules stay as settled in `plan-a-A2+plan-b-B2.md`.
4. Make no edit to any branch file, test, doc, config or commit. Report the conformance result and any mismatch to the orchestrator. On passing confirmation, proceed to the completion checklist compression.

**Callers / wiring to update:**
- None. This phase changes no branch file and updates no caller, import, wiring point or configuration key.

**Config / schema / migrations:**
- None. No configuration key, schema or migration is added or changed.
- Retained records and their named consumer/owner: none.

**Touched files:**
<!-- touched-files:start -->
- No branch file in `plan-c` is created, changed or deleted by this phase.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Make no branch file edit, no test edit, no doc edit and no commit in the plan-c worktree. Keep branch `plan-c` at `52b218a` with a clean status.
- Do not create `js/trails.js`, `docs/interaction.md`, `js/spatial-hash.js`, `js/narrowphase.js`, `js/softbody.js` or `js/rope.js` in this phase, and do not edit `js/bodies.js`, `js/world.js`, `js/vec2.js` or `js/render.js`.
- Do not merge plan-b or plan-c assertion blocks into one `check.mjs`, do not add plan-b's assertions or modules to plan-c's branch, and do not remove the side-effect `import "./js/cloth.js";` on plan-c. Do not change the palette or `MATERIALS` in this phase.
- Do not combine `resizeWorld` with a generalized `collideBodies` or otherwise change `js/world.js` on plan-c's branch. The release merge-resolution pass owns that combination and the `check.mjs` merge.
- Do not write plan-b's resolution phase, edit plan-b plan files or alter plan-b's status table. Report any conformance mismatch to the orchestrator rather than patching files or widening this phase.
- Prose follows the repository documentation style and states current facts without history or plan references in permanent repository files. Plan documents live outside the project repository; never stage or commit `AGENT-INSTRUCTIONS/` from the worktree.

**Tests:**
- New/changed/deleted: none. Zero test functions added and zero deleted. No check assertion changes in this phase.
- Fast gate: on the unchanged branch run `node check.mjs` and confirm it prints `ok`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, and `git diff --check`, plus confirm clean `git status --porcelain` and HEAD `52b218a`.
- Conditional gates: none. No page, `js/` module, stylesheet, server or agent generation changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- In the plan-c worktree, run `git rev-parse --short HEAD` and confirm `52b218a`, run `git status --porcelain` and confirm it prints nothing, and confirm the files and modules named absent in Current state remain absent.
- Read `check.mjs`, `js/render.js`, `js/world.js`, `js/bodies.js`, `js/vec2.js`, `js/app.js`, `js/main.js`, `js/interaction.js`, `index.html`, `style.css`, the held C3 phase and `plan-b-B2+plan-c-coding-done.md`, and confirm the Current state bullets and plan-c's side and release merge ownership in Build plan steps 2 and 3.
- Run `node check.mjs` and confirm it prints `ok`. No browser step is required because no page, module, stylesheet or server changes.

**Completion checklist (gate):**
- [ ] Gate level `minimal` requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Plan-c branch HEAD is `52b218a`, the working tree is clean and no branch file was created, changed or deleted.
- [ ] Plan-c's C3 contract matches shared design `plan-b-B2+plan-c-coding-done.md` sections 1, 2 and 4: `js/trails.js` and `docs/interaction.md` created, named plan-c files edited, `js/bodies.js`, `js/world.js` and `js/vec2.js` untouched, side-effect cloth import kept, trail assertions local to plan-c's block, `TRAIL_COLOR` and `COLLISION_SHAPE_COLOR` added, the headless check additions limited to the trail and extended drawing-color assertions with keyboard controls proven by the browser load gate, and `GRABBED_MARK_COLOR`, `TRAIL_COLOR` and `COLLISION_SHAPE_COLOR` checked pairwise distinct against every `MATERIALS` entry and the background.
- [ ] `resizeWorld` stays in `js/world.js` as plan-c C2 owns it with circle-only `collideBodies`, and release merge-resolution ownership of combining it with plan-b B3's generalized `collideBodies` is confirmed.
- [ ] Release merge-resolution ownership of the `check.mjs` assertion-block and import merge (including the drop of the side-effect cloth import) and of the palette check over later plan-b B3 materials is confirmed and recorded in the frozen contract.
- [ ] No plan-b branch file, plan-b plan file, plan-b status table or plan-b resolution phase was written or edited.
- [ ] No test or doc edit is part of this phase; receipt reports 0 test functions added and 0 deleted.
- [ ] Fast phase gate passes on the unchanged branch; no conditional or slow gate applies.
- [ ] No safety commit is made because no branch file changed; this phase document and the plan-c status table are updated outside the project repository.
- [ ] Revision-bound verification receipt exists naming unchanged base and tested head `52b218a` with the fast gate commands run.
- [ ] On passing evidence: compress this file into `phases/done/C3r-shared-check-and-palette-conformance.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote C3 and detail it fresh citing `plan-b-B2+plan-c-coding-done.md` and `plan-a-A2+plan-b-B2.md`, unless the next row is the user-test phase.

**Exit:** plan-c's branch baseline and its C3 assignment confirm plan-c's side of the shared design with no branch file change, release merge-resolution ownership of the `check.mjs` merge, palette conformance for plan-b B3 materials and the `resizeWorld` plus generalized `collideBodies` combination is recorded, and the C3 row is ready for fresh detail citing both shared designs.
