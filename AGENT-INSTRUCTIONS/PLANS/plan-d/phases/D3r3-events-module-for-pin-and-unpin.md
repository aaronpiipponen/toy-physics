## Phase D3r3 - Events module for pin and unpin

**Status:** active.
**Depends on:** D3r (`phases/done/D3r-recorded-events-and-snapshot-angle.md`): `createWorld` carries `recordedEvents: []`. D3r2 (`phases/done/D3r2-shared-id-counter-and-pin-helpers.md`): `nextId: 1` starts one shared counter, both makers stamp live `id` fields from it, and `js/cloth.js` exports `pinParticle(world, particle)` and `unpinParticle(world, particle)`. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` (event identity by id, delegation to the pin helpers, superseded on field naming by the pair design below) and `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` (one events module, `targetId` identity, apply-before-push recording).
**Scope:** create `js/events.js` on this branch with the merged events shape, handling `pin` and `unpin` only: `recordEvent(world, event)` stamps `tick: world.tick`, applies the event through `applyEvent` first, and only then pushes the stamped event onto `world.recordedEvents` and returns it; `applyEvent(world, event)` finds the particle by `event.targetId` and delegates to `pinParticle`/`unpinParticle`, throwing on an unknown type, a bad tick or an unknown `targetId`. `check.mjs` gains one block exercising the new API with the merged call shape `recordEvent(world, { type: "unpin", targetId })` and `recordEvent(world, { type: "pin", targetId })`. Held D3 then re-details fresh: it drops its events-creation step and keeps `replayScenario` with whole-event copies, the Replay button, the stats readout and `docs/scenarios.md`. The six interaction cases join this switch at the release merge, and the version 1 serializer stays untouched here.
**Gate level:** standard - a new DOM-free seam with deterministic pin behavior and loud rejection, confined to `pin`/`unpin` on this branch. The browser load gate applies because a `js/` module is added, as the local gates table requires.
**Simplicity statement:** one module, two functions, two event types. No `grab`/`move`/`release`/`addBody`/`addCloth`/`erase` case, no pointer recording, no replay function, no second recorder and no serializer change is added. Unknown types, bad ticks and unknown targets raise a plain `Error`; nothing is recorded for a rejected event and no fallback behavior exists.

**Current state (verified):**
- No `js/events.js` file exists on this branch and no `recordEvent`, `applyEvent` or replay symbol exists anywhere in `js/` or `check.mjs` (verified in the held D3 detail and the tree read for this phase).
- `js/world.js:16-32` - `createWorld(seed, width, height)` returns `recordedEvents: []` at `js/world.js:27` and `nextId: 1` at `js/world.js:28`, then calls `createOpeningState(world)`. `stepWorld` is at `js/world.js:228-238` and increments `world.tick` after the substeps.
- `js/world.js:35` - `SCENARIO_VERSION` is `1`. `serializeWorld` (`js/world.js:58-82`) writes an explicit field list with no recorded events, no live `id` fields and constraint endpoints as array indexes (`js/world.js:71-72`); `deserializeWorld` (`js/world.js:85-168`) builds through `createWorld` at `js/world.js:137`, so a loaded world carries an empty `recordedEvents` and id-less particles and bodies. This phase leaves all of it unchanged.
- `js/cloth.js:61-71` - `pinParticle(world, particle)` sets `pinned = true` and copies position values into `previous`; `unpinParticle(world, particle)` sets `pinned = false` only. These helpers are the only pin path and stay untouched.
- `js/cloth.js:11-13` - `makeClothPatch` stamps `id: world.nextId` and increments before pushing, particles in row order with `pinned: row === 0`, so the first row of `Cloth Drape` is pinned and later rows are free. `js/bodies.js` `makeFallingCircle` stamps body `id` the same way, so ids are unique across particles and bodies combined.
- `check.mjs:55-93` - the D3r2 block asserts the shared counter and calls `pinParticle`/`unpinParticle` directly at `check.mjs:77` and `check.mjs:86`. Those direct helper calls stay; this phase adds event-path coverage beside them.
- `check.mjs:97-99` and `check.mjs:126-128` - built and restored worlds assert an empty `recordedEvents` array. `check.mjs:177-192` ends the D2 wrong-version and broken-shape assertions before `console.log("ok")` at `check.mjs:193`.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md:33-34` - the held D3 detail specifies the superseded shape `recordEvent(world, type, id)` with an `id` field and the copy shape `{ type, tick, id }` at `D3:40`. The pair shared design supersedes both: the merged signature is `recordEvent(world, event)` with `targetId`, and replay copies whole stamped events.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` - the merged contract: stamped-object shape `{ type, tick, ...payload }`, apply-before-push recording, `pin{targetId}`/`unpin{targetId}` delegation, unknown-type/bad-tick/missing-target throws, and the branch rule that this branch knows `pin`/`unpin` only until the release merge.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md` - the delegation and id-reading rules this phase keeps, with field naming now governed by the pair design above.
- `js/cloth.js:61-71` - the landed `pinParticle` and `unpinParticle` bodies `applyEvent` delegates to; both stay byte-identical.
- `js/world.js:16-32` - the `createWorld` field list (`recordedEvents` at `:27`, `nextId` at `:28`) the new module writes and reads.
- `check.mjs:55-93` - the D3r2 counter and pin-helper block, whose direct helper calls this phase does not rewrite.
- `phases/D3-deterministic-replay-and-scenario-stats.md` - the held detail being re-detailed after this phase: its remaining scope (`replayScenario`, Replay button, stats readout, `docs/scenarios.md`) is named there and stays planned, not implemented here.

**Build plan:**
1. `js/events.js` - create the module with a one-line header in the file style of the other `js/` modules ("Recorded pin and unpin events and their application to the world."), importing `pinParticle` and `unpinParticle` from `./cloth.js`. Export two functions:
   - `recordEvent(world, event)` - build the stamped event `{ ...event, tick: world.tick }`, call `applyEvent(world, stamped)`, and only then push the stamped event onto `world.recordedEvents` and return it. Applying first means a rejected event (unknown type, unknown `targetId`) throws before anything is recorded, so every recorded event was applied to the run. The tick read from the world is always a non-negative integer, so a recorded tick is never bad.
   - `applyEvent(world, event)` - validate the stamped object, then switch on `event.type`:
     - Throw a plain `Error` when `event` is not an object (`"event must be an object"`), when `event.tick` is not a non-negative integer (`"event tick must be a non-negative integer"`), or when `event.type` is neither `"pin"` nor `"unpin"` (`` `unknown event type ${event.type}` ``, the same wording plan-c's landed module throws).
     - Case `"pin"`: find the particle with `particle.id === event.targetId` in `world.particles`; throw `"pin names no particle"` when absent; call `pinParticle(world, particle)`.
     - Case `"unpin"`: find the particle the same way; throw `"unpin names no particle"` when absent; call `unpinParticle(world, particle)`.
     - Never set `pinned` directly, never look a particle up by array index, and never accept a body as a pin target: a `targetId` naming a body throws as no particle. No other event type is handled: the six interaction types throw as unknown on this branch until the release merge joins them into the same switch.
2. `check.mjs` - import `recordEvent` and `applyEvent` from `./js/events.js` beside the existing imports, and append one block after the broken-shape assertion (after `check.mjs:192`, before the `console.log` at `check.mjs:193`), still inside the one script with zero new test functions:
   - Build `Cloth Drape` through the existing `clothDrape` preset object in `createWorld(SEED, 960, 540)`. Read the first particle with `pinned === true` and keep its stamped `id` in a local const `targetId`, never a hardcoded value or an array index used for identity.
   - Step 5 ticks, then `recordEvent(world, { type: "unpin", targetId })`. Assert that particle now has `pinned === false`, that `world.recordedEvents` holds exactly one event, and that the recorded event carries `type: "unpin"`, `tick: 5` and `targetId`. Step to tick 20, then `recordEvent(world, { type: "pin", targetId })` and assert `pinned === true` with two recorded events.
   - Assert rejection recording: `recordEvent(world, { type: "pin", targetId: -1 })` throws and leaves `world.recordedEvents.length` at 2; `applyEvent(world, { type: "grab", tick: 20, targetId })` throws as an unknown type on this branch; `applyEvent(world, { type: "pin", tick: -1, targetId })` throws on the bad tick. Catch each with `try/catch` and throw a failing `Error` when no error was raised.
   - The block is one coherent behavior (recorded pin and unpin events apply, record in order and reject loudly) with its negative checks; it is not a per-type test matrix and adds no test function.
3. No other file changes. `js/world.js`, `js/cloth.js`, `js/scenarios.js`, `js/main.js`, `js/app.js`, `index.html` and `style.css` stay byte-identical: nothing on the page imports the new module yet, the pin helpers and the version 1 serializer stay untouched, and held D3 owns `replayScenario`, the Replay button, the stats readout and `docs/scenarios.md` when it is re-detailed.
4. Docs: no `docs/` page changes in this phase. `docs/scenarios.md` is held D3 scope.

**Callers / wiring to update:**
- None on the page: no module imports `js/events.js` in this phase. Its only caller is the new `check.mjs` block.
- `check.mjs:77` and `check.mjs:86` - the D3r2 direct `pinParticle`/`unpinParticle` calls stay as they are; the new block covers the event path beside them.
- Held D3 (`phases/D3-deterministic-replay-and-scenario-stats.md`) is re-detailed fresh after this phase lands, dropping its events-creation step and its `{type, tick, id}` shapes for `targetId` and whole-event copies.

**Config / schema / migrations:**
- None. No config keys, no migration, no schema change. The saved scenario shape stays version 1 exactly as frozen in D2: `SCENARIO_VERSION` remains `1` at `js/world.js:35`, and recorded events and live ids stay out of `serializeWorld` output.
- Retained records: `world.recordedEvents` keeps its D3r owner and gains its first writer. Consumer: held D3's `replayScenario` once re-detailed. No new stored field, log or receipt is added, and nothing is written into a saved scenario, slot or export.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - created: `recordEvent(world, event)` apply-first and `applyEvent(world, event)` for pin and unpin by `targetId`, delegating to the pin helpers.
- `check.mjs` - changed: one block recording unpin at tick 5 and pin at tick 20 by stamped `targetId`, plus unknown-target, unknown-type and bad-tick rejection assertions.
- Adds: nothing. `js/world.js`, `js/cloth.js`, `js/scenarios.js`, `js/main.js`, `js/app.js`, `index.html`, `style.css` and every `docs/` page are unchanged.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT set `pinned` directly anywhere in `js/events.js`: the `pin`/`unpin` cases delegate to `pinParticle`/`unpinParticle`, the only pin path as an event path.
- MUST NOT use an `id` event field or an array-index lookup. Every id-addressed event names its target by `targetId`, matched against live particle `id` values.
- MUST NOT record a rejected event: `recordEvent` applies before pushing, with no catch-and-push and no compensation entry.
- MUST NOT add any `applyEvent` case beyond `pin` and `unpin` on this branch. `grab`, `move`, `release`, `addBody`, `addCloth` and `erase` throw as unknown types here until the release merge unions the eight cases into one switch.
- MUST NOT touch the serializer: no `SCENARIO_VERSION` bump, no live-id writing, no `nextId` writing, no combined particle and body id validation, no particle-id constraint endpoints. The version 2 identity rules are release merge work per the shared design, and `check.mjs:177-183` keeps asserting that version 2 is rejected here.
- MUST NOT copy plan-c's `js/events.js` or any plan-c code into this branch. No commits move between branches.
- MUST NOT add `replayScenario`, a Replay button, a stats readout or a `docs/` page: held D3 owns those after its fresh re-detail.
- MUST NOT add a build step, backend, dependency or external asset; every path stays relative (hard invariant 1).
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` gains one block (step 2) inside the one script and zero new test functions, within the REPO-RULES section 3a budget. No test file is created or deleted, and no existing assertion is weakened.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load (desktop width and phone width), because the gates table runs it when a `js/` module changes; the new module is not imported by the page yet, so the check confirms the page still loads with advancing counters and zero console errors. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`, including the new block: unpin recorded at tick 5 and pin at tick 20 on the stamped `targetId`, and the unknown-target, unknown-type and bad-tick rejections leaving two recorded events.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>`, open the page at desktop width and at phone width, and confirm zero console errors, advancing counters and no console or page change from the added module. Stop only the server process this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `js/events.js` exports `recordEvent(world, event)` (apply before push) and `applyEvent(world, event)` handling `pin`/`unpin` by `targetId` through `pinParticle`/`unpinParticle`, with loud errors on an unknown type, a bad tick and an unknown `targetId`, and no other case.
- [ ] `check.mjs` passes with the new block using `recordEvent(world, { type: "unpin", targetId })` and `{ type: "pin", targetId }`, the stamped id read off the built world, and rejections leaving the recorded count unchanged.
- [ ] `js/world.js`, `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION`, `js/cloth.js` and the pin helpers are unchanged; version 2 is still rejected on this branch.
- [ ] No interaction event case, replay function, Replay button, stats readout or `docs/` page exists in the diff; held D3 carries those after re-detail.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added/deleted (zero and zero).
- [ ] Fast phase gate and the browser load conditional gate pass; slow gates: none.
- [ ] No `docs/` page changes; none is stale or wrong, and none refers to a plan.
- [ ] Safety commit on branch `plan-d`.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/D3r3-events-module-for-pin-and-unpin.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `js/events.js` exists on plan-d in the merged shape with `pin`/`unpin` only, recorded through apply-before-push `recordEvent(world, event)` by `targetId`; the version 1 serializer and the pin helpers are untouched, and held D3 is ready to re-detail around whole-event replay copies.
