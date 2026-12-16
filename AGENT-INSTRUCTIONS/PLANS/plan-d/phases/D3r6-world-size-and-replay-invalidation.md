## Phase D3r6 - World size and replay invalidation

**Status:** active.
**Depends on:** D3r5 (`phases/done/D3r5-kind-branched-saved-shape.md`), D3r3 (`phases/done/D3r3-events-module-for-pin-and-unpin.md`), D2 (`phases/done/D2-save-load-export-and-import.md`), and the extension section of `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md`.
**Scope:** detail only. Amend the held D3 detail at `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` so the re-detailed D3 implements three rules from the shared extension: captured argument `replayBase` capture in `buildPreset`, CSS pixel sizes at the `deserializeWorld` sites, and a resize handler that clears `replayBase` on a size change. The resize handler line itself is implemented by the re-detailed D3, not by this phase. No product code, test, markup, style or `docs/` page changes in this phase. The merged handler and size wiring (CSS box from `sizeCanvas()`, clearing beside `resizeWorld`) are release merge work. Serializer shape, the eight case events contract and whole event replay copies are untouched.
**Gate level:** minimal - documentation only, no runtime behaviour changes in this phase.
**Simplicity statement:** section edits in one held phase file, replacing a canvas re-read and an unchanged handler premise with the captured argument and clearing rules. No new record, handler, helper or test is added. Replay across a size changing resize is not made to work by extra machinery: the base clears and Replay reports that a Reset is needed first, exactly as a load or import behaves in D3.

**Current state (verified):**
- `phases/D3-deterministic-replay-and-scenario-stats.md:48` - D3 step 4 sets `replayBase = { seed: SEED, preset: name, width: canvas.width, height: canvas.height }` after `preset.build(world)`. The size comes from a canvas re-read, not from the arguments passed to `createWorld`.
- `phases/D3-deterministic-replay-and-scenario-stats.md:51` - D3 step 4 states the resize handler at `js/main.js:93-97` is unchanged and `replayBase` keeps the build size after a resize. `phases/D3-deterministic-replay-and-scenario-stats.md:7` - the Simplicity statement lists replaying across canvas resizes as not handled, with no clearing rule. `phases/D3-deterministic-replay-and-scenario-stats.md:93` - the Rules clear the base on a load or import only.
- `js/main.js:10-14` on this branch - `sizeCanvas()` sets `canvas.width` and `canvas.height` to the floored CSS box, so canvas dimensions equal CSS size here. `js/main.js:19-25` - `buildPreset(name)` calls `sizeCanvas()` then `createWorld(SEED, canvas.width, canvas.height)` at `js/main.js:23`. `js/main.js:71` and `js/main.js:89` - `deserializeWorld(data, canvas.width, canvas.height)` at the load and import sites. `js/main.js:93-97` - the resize handler rewrites `world.width` and `world.height` from canvas values.
- `js/world.js:85` on this branch - `deserializeWorld(data, width, height)`, building through `createWorld(data.seed, width, height)` at `js/world.js:137`. The extension governs which size the caller hands in. It changes no serializer shape.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md:23` - D3 is the active row at the time of this detail. This settlement inserts D3r6 directly before D3 and sets D3 back to planned (see the status table change recorded in Build plan step 6).
- The partner branch `plan-c` carries `sizeCanvas()` returning the CSS box with a device pixel ratio backing store at `js/main.js:12-19` (sibling worktree `../plan-c/js/main.js`), and `resizeWorld` at `js/world.js:108`. Those symbols land on this branch at the release merge only.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` lines 80 to 119 - the extension contract for this pair. The events section at lines 1 to 78 stands as written and is not edited by this phase.
- `phases/D3-deterministic-replay-and-scenario-stats.md` - the held detail this phase amends, in full. Amend only the passages named in the Build plan.
- `js/main.js:10-25`, `js/main.js:71`, `js/main.js:89`, `js/main.js:93-97` on this branch - `sizeCanvas`, `buildPreset`, both `deserializeWorld` sites and the resize handler the re-detailed D3 will edit.
- `phases/done/D3r5-kind-branched-saved-shape.md` - the serializer extension stays release merge work. This phase touches no saved shape text in D3 except to leave it standing.

**Build plan:**
1. `phases/D3-deterministic-replay-and-scenario-stats.md`, Scope and Simplicity statement: add the CSS pixel rule and the resize clearing rule, and drop the premise that `replayBase` survives a resize. State in Scope that every width and height handed to `createWorld`, `deserializeWorld` or `replayScenario` is the CSS box from `sizeCanvas()`, never a backing store dimension, and that on this branch the canvas dimensions equal the CSS box while at the release merge the size sites take `box.width` and `box.height`. State in the Simplicity statement that a size changing resize clears `replayBase` so Replay throws the same Reset first message as a load or import, and that a same size resize clears nothing. Remove "replaying across canvas resizes from before the resize" as a silently kept build size case.
2. Same file, Current state: amend the `js/main.js` bullet to name the two `deserializeWorld` sites at `js/main.js:71` and `js/main.js:89` beside `buildPreset` at `js/main.js:23`, and to state that each passes `canvas.width` and `canvas.height` which equal the CSS box on this branch. Add one bullet recording the partner branch contract: `sizeCanvas()` on plan-c returns the CSS box and sets the backing store to CSS size times device pixel ratio, so no canvas dimension is a world size after the merge.
3. Same file, Read first: add the extension section of the shared design (lines 80 to 119) as a required read, and add `js/main.js:93-97` with the note that the handler gains the clearing rule in step 5 below. Keep every existing read first entry.
4. Same file, Build plan step 4 (`js/main.js`): replace the `replayBase` capture and the resize bullet with the following, worded to this effect with the exact assignment kept:
   - In `buildPreset(name)`, capture the size in local constants before creating the world: `const width = canvas.width;` and `const height = canvas.height;` (the CSS box on this branch), then `world = createWorld(SEED, width, height);`, then `preset.build(world);`, then `replayBase = { seed: SEED, preset: name, width, height };`. The captured width and height are the exact local arguments passed to `createWorld` in that call. No canvas value is re-read for `replayBase` at build time or at replay time, and `onReplay` passes the captured fields through `{ ...replayBase, events: world.recordedEvents }` unchanged.
   - State that the `deserializeWorld` sites in `onLoadSlot` and `onImportFile` pass CSS sizes (canvas dimensions, equal to the CSS box on this branch). At the release merge those sites and the `createWorld` site in `buildPreset` take `box.width` and `box.height` from the merged `sizeCanvas()`. Neither site is a step of this phase or of D3 on this branch beyond the D3 wording.
   - Replace the unchanged resize bullet with: the resize handler at `js/main.js:93-97` compares the new CSS size against `world.width` and `world.height` before the rewrite, sets `replayBase = null` when either dimension differs, then rewrites `world.width` and `world.height` as today. A same size resize clears nothing. At the release merge the same comparison and clearing sit beside `resizeWorld(world, box.width, box.height)`. Camera pan and zoom never touch `replayBase`.
5. Same file, Rules, Acceptance test and Completion checklist: add a Rule that no size handed to `createWorld`, `deserializeWorld` or `replayScenario` comes from a backing store dimension, that `replayBase` holds captured `createWorld` arguments only, and that the base clears exactly on a size changing resize and on a load or import, never on a same size resize or a camera move. Extend the existing load clears rule to name the resize case. Add acceptance steps for the re-detailed D3: run a preset, resize the window to a different size, click Replay and confirm `Could not replay scenario: Replay needs a preset build. Reset or choose a preset first.` with the scene unchanged, confirm Reset rebuilds a base and Replay succeeds, and confirm a same size resize (no box change) leaves Replay working. Add matching Completion checklist items for the captured argument assignment and the clearing rule. Leave the serializer, events and whole event copy passages byte identical.
6. Confirm the status table in `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md` places this phase as the active row directly before D3, with D3 at planned and its Phase file cell empty. The advancer makes that table change when detailing this settlement. The implementer changes no status row.
7. No other file changes. `js/main.js`, `js/scenarios.js`, `js/world.js`, `js/events.js`, `js/app.js`, `index.html`, `style.css`, `check.mjs` and every `docs/` page stay byte identical in this phase.

**Callers / wiring to update:**
- In the held D3 detail only: `buildPreset` (reached by `onReset` and `onPresetChange`) captures the arguments, the resize handler clears beside the size rewrite, and `onReplay` reads the captured fields. The two `deserializeWorld` callers (`onLoadSlot`, `onImportFile`) keep their call shape on this branch and take the CSS box at the release merge. No wiring changes in this phase.

**Config / schema / migrations:**
- None. No config keys, schema or migrations.
- Retained records: none added by this phase. `replayBase` stays the in memory record owned by `js/main.js` on the scenarios branch, with `onReplay` as its consumer, exactly as D3 already states.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - changed: captured argument capture, CSS size sites and resize clearing rule, with matching Rules, Acceptance and checklist text.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change product code, tests, markup, style or any `docs/` page in this phase.
- MUST NOT edit the events section of the shared design file, or any settlement text above line 80 of `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md`.
- MUST NOT write the merged `box.width` and `box.height` wiring, the `sizeCanvas()` return change or the beside `resizeWorld` clearing as a step of this phase or of D3 on this branch. Each is release merge work stated as such in the D3 detail.
- MUST NOT leave any passage in the D3 detail stating that `replayBase` keeps the build size across a size changing resize, or that the resize handler is unchanged.
- MUST NOT state a canvas dimension as a world size without the CSS box qualification for this branch, and MUST NOT touch the serializer shape, the eight case events contract or whole event replay copies.

**Tests:**
- New/changed/deleted: none. Zero new test functions, inside the REPO-RULES §3a budget. No test file changes. The resize and capture behaviour gets its proof in the re-detailed D3 acceptance, not here.
- Fast gate: changed file re-read plus `git diff --check`. `node check.mjs` is not required because no code changes.
- Conditional gates: none. No `js/` module, page, stylesheet or server changes, so no browser load gate. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- **Not required - automated phase gates prove acceptance**: re-read the amended passages of the D3 detail and confirm the captured argument assignment, the CSS size site statement and the resize clearing rule appear as specified, confirm no passage states the handler is unchanged or the base survives a resize, and confirm `git diff --check` passes and `git diff` names only the D3 detail file.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The held D3 detail captures `replayBase` from the exact local `createWorld` arguments in `buildPreset`, states the CSS size rule at every size site including both `deserializeWorld` sites, and specifies the resize clearing rule with the same size and camera exceptions.
- [ ] No passage in the D3 detail states the resize handler is unchanged, keeps the build size across a size changing resize, or treats a backing store dimension as a world size.
- [ ] Serializer shape, events contract and whole event replay copy passages in the D3 detail are unchanged. No product file, test file or `docs/` page changed.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added and deleted (zero and zero).
- [ ] Documentation gate passes: changed file re-read plus `git diff --check`. Slow gates: none.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/D3r6-world-size-and-replay-invalidation.md` (frozen contract only), flip the `full-plan.md` status row to `done`, and return D3 to active detailing in the same advancer pass.

**Exit:** the held D3 detail specifies captured argument `replayBase`, CSS size sites and resize clearing for the re-detailed D3 to implement on this branch, D3r6 is the sole active row ahead of a planned D3, and no product behaviour changed.
