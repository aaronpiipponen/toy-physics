## Phase C2r3 - Apply before record

**Status:** active.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`): the landed `grab`/`move`/`release` recorder and applier in `js/events.js`. C2r (`phases/done/C2r-cloth-kind-and-grab-order.md`) and C2r2 (`phases/done/C2r2-tools-group-label.md`): the frozen pre-C2 contracts. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` (one events module, `targetId` identity, apply-before-push recording, whole-event replay copies).
**Scope:** switch the landed recorder in `js/events.js` to apply-before-push, and update the held C2 phase detail to the merged eight-case events contract. On this branch the recorder applies the stamped event first and pushes it onto `world.recordedEvents` only when application succeeds, so a rejected event is never recorded and every passing event behaves as it does on the landed code. The C2 detail update names all eight event types (`grab`, `move`, `release`, `addBody`, `addCloth`, `erase`, `pin`, `unpin`), the `pin`/`unpin` delegation to the pin helpers the release merge supplies, and whole-event replay copies, while C2 itself still implements only `addBody`/`addCloth`/`erase` on this branch. The union of the eight `applyEvent` cases and every serializer change are release merge work, not steps of this phase or of C2 on this branch.
**Gate level:** standard - a bounded ordering change in the recorder seam plus a phase-detail update, with the browser load gate because `js/events.js` is loaded by the page and used by the pointer drag.
**Simplicity statement:** no new event type, case, field or helper is added on this branch. `applyEvent` keeps exactly its three landed cases and its unknown-type throw, so `pin` and `unpin` raise `unknown event type pin` and `unknown event type unpin` here until the release merge joins those cases. No legacy push-then-apply path, no swallow-and-record fallback, and no serializer work is added.

**Current state (verified):**
- `js/events.js:4-9` - `recordEvent(world, event)` stamps `{ ...event, tick: world.tick }`, pushes the stamped event onto `world.recordedEvents`, then calls `applyEvent(world, stamped)` and returns it. A rejected event therefore stays recorded on the landed code.
- `js/events.js:11-31` - `applyEvent(world, event)` handles exactly `grab`, `move` and `release`, finds grab targets by `event.targetId` in particles then bodies at `js/events.js:15`, and throws `unknown event type ${event.type}` at `js/events.js:29` otherwise. Its doc comment at `js/events.js:11` reads "Apply one recorded drag event to the world grab state."
- `js/events.js:3` - the `recordEvent` doc comment reads "Stamp the event with the world tick, record it, apply it, and return the stamped event.", naming the landed order.
- `js/cloth.js:5-32` - `makeClothPatch(world, origin, columns, rows, spacing)` stamps particle `id` values from `world.nextId` and `kind: "cloth"` at `js/cloth.js:11`. No `pinParticle` or `unpinParticle` export exists in this branch's `js/cloth.js` (the file ends at `solveClothConstraints`, `js/cloth.js:34-59`): the pin helpers arrive from plan-d at the release merge. Their signatures are verified against plan-d's landed code in the sibling worktree: `../plan-d/js/cloth.js:62` exports `pinParticle(world, particle)` and `../plan-d/js/cloth.js:69` exports `unpinParticle(world, particle)`, so step 3 records those exact signatures, not invented ones.
- `check.mjs:68-89` - the recorded grab block records `grab`, `move`, `release` through `recordEvent(world, { type, ... })` at `check.mjs:74-80` and asserts three recorded events in order with numeric ticks at `check.mjs:82-88`. No check asserts what a rejected event leaves behind.
- `check.mjs:127-131` - the C2r grab-order block records a `grab` and asserts position `143.75` within `0.001`. This block stays byte-identical.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C2-tools-camera-and-touch.md:10` - the held C2 detail states that `applyEvent` handles exactly `grab`, `move`, `release`, and its build step 1 at `C2-tools-camera-and-touch.md:29` adds `addBody`, `addCloth` and `erase` before the default throw. It names no `pin`/`unpin` case and no replay copy shape.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` seams list (the `recordEvent`/`applyEvent` bullet, immediately after the status table) - states that this plan adds the cases `grab`, `move`, `release`, `addBody`, `addCloth` and `erase` and frames the recorder as a starting-tree module handling `pin` and `unpin`. The following bullet states "Ids: events name particles and bodies by `id`", a stale line beside the landed `targetId` field at `js/events.js:15`. Step 4 quotes the exact current text of both bullets to replace, so line numbers are not load-bearing.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md` - the merged contract this phase records: stamped-object shape, apply-before-push in `recordEvent`, the eight payloads, `pin`/`unpin` delegation to `pinParticle`/`unpinParticle`, whole-event replay copies, and the version 2 serializer rules assigned to the release merge.
- `js/events.js` - the landed recorder and applier this phase reorders at `js/events.js:4-9` and leaves otherwise unchanged.
- `js/cloth.js` - confirms no pin helper exists on this branch, so no `pin`/`unpin` case is written here.
- `phases/C2-tools-camera-and-touch.md` - the held detail this phase updates: its Current state, build step 1, Config section and Rules section.
- `check.mjs:68-89` and `check.mjs:117-132` - the grab recording block this phase extends and the grab-order block that stays byte-identical.
- `docs/requirements.md` item 42 - recorded pointer input enters a replay as a recorded event and in no other form.

**Build plan:**
1. `js/events.js`, `recordEvent` - reorder the body to apply-before-push and no other change:
   - Before: stamp, `world.recordedEvents.push(stamped)`, `applyEvent(world, stamped)`, `return stamped`.
   - After: stamp the same way (`{ ...event, tick: world.tick }`), call `applyEvent(world, stamped)`, then `world.recordedEvents.push(stamped)`, then `return stamped`. The signature `recordEvent(world, event)` and the stamped-object shape are unchanged.
   - Update the doc comment at `js/events.js:3` to read: "Stamp the event with the world tick, apply it, record it, and return the stamped event." A rejected event throws out of `applyEvent` before the push runs, so nothing is recorded for it.
2. `js/events.js`, `applyEvent` - no case change. The three landed cases byte-stay, the `applyEvent` doc comment at `js/events.js:11` stays, and `pin`/`unpin` keep hitting the default throw `unknown event type ${event.type}` on this branch. No import is added: this branch has no `pinParticle`/`unpinParticle` to import, and the two cases join the switch at the release merge.
3. `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C2-tools-camera-and-touch.md` - update the held C2 detail to the merged contract, in these places and no others:
   - Current state, the `js/events.js` bullet: state that `recordEvent` applies before pushing and that `applyEvent` handles `grab`, `move`, `release` on this branch, with `addBody`, `addCloth` and `erase` added by C2 and `pin`, `unpin` joining the same switch at the release merge.
   - Build step 1: after the three added cases, add the merged-contract sentences: at the release merge the same switch gains `pin {targetId}` and `unpin {targetId}`, each finding the particle by `targetId` and delegating to `pinParticle(world, particle)` / `unpinParticle(world, particle)` from `js/cloth.js`, with no case setting `pinned` directly; on this branch both types throw as unknown until that merge. State that every id-addressed event names its target by `targetId` and that no `id` event field exists.
   - Config / schema / migrations, retained-records bullet: state that replay copies whole stamped events (`{ ...event }`, preserving `point`, `radius` and `targetId`), applies each through `applyEvent` before the step of its tick, and leaves exactly the applied events on the replayed world, with no `{type, tick, id}` copy shape.
   - Rules / MUST NOT: add one line stating that C2 on this branch adds no `pin`/`unpin` case and no pin helper, and that the eight-case union is release merge work.
   - Everything else in the C2 detail (camera, tools wiring, resize, panel, tests, acceptance) stays as written.
4. `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - correct the two stale seam bullets in the "Seams the starting tree provides" list, matched by their current text, not by line number:
   - The `recordEvent`/`applyEvent` bullet (the one ending "the starting module handles `pin` and `unpin` and throws on any other type"): replace that closing claim so the bullet states the landed and merged contract in one breath - `recordEvent(world, event)` stamps `tick: world.tick`, applies through `applyEvent` first, and only then pushes onto `world.recordedEvents`; `applyEvent` on this branch handles `grab`, `move`, `release` and, after C2, `addBody`, `addCloth` and `erase`, each id-addressed case naming its target by `targetId`; the `pin`/`unpin` cases join the same switch at the release merge, delegating to `pinParticle`/`unpinParticle`. The stale "starting module handles `pin` and `unpin`" framing is removed, not kept beside the new text.
   - The ids bullet (currently "Ids: events name particles and bodies by `id`."): replace the whole bullet text with "Ids: every id-addressed event names its particle or body by `targetId`."
   - No status row, scoped phase text or other binding rule changes in this step. The "Starting state" paragraph keeps its starting-tree framing: it describes the tree this plan started from, so its `pin`/`unpin` sentence stays.
5. `check.mjs` - extend the recorded grab block (`check.mjs:68-89`) after its tick assertion at `check.mjs:86-88`, still inside the same block with zero new test functions: call `recordEvent(world, { type: "move", point })` inside a `try/catch`, throw a failing `Error` when no error is raised (the block runs after `release`, so `move` has no grab and `applyEvent` throws `move with no grab`), then assert `world.recordedEvents.length` is still `3`. This proves a rejected event is not recorded. No other block changes; the grab-order block at `check.mjs:117-132` stays byte-identical.
6. Docs: no `docs/` page changes in this phase. No product behavior visible to a user changes, and `docs/interaction.md` remains C3 scope as the held C2 detail records.

**Callers / wiring to update:**
- `js/interaction.js` - no edit: `createPointerDrag` handlers call `recordEvent` and read nothing back from the push order, so the reorder is invisible to them.
- `check.mjs:74`, `check.mjs:75`, `check.mjs:80`, `check.mjs:127` - the four landed `recordEvent(world, { type, ... })` call sites keep their argument shape and their passing behavior; only the rejected-event outcome changes, and step 5 pins it.
- `phases/C2-tools-camera-and-touch.md` - updated per step 3; it is re-detailed fresh after this phase lands, and this update is the record it carries forward.
- No other caller reads `recordEvent` or `applyEvent` on this branch. No import changes anywhere.

**Config / schema / migrations:**
- None. No config keys, no schema, no migrations, no saved-scenario shape: this branch has no serializer, and the version 2 identity rules (live `id` writing, combined particle and body id validation against `nextId`, particle-id constraint endpoints superseding version 1 index endpoints) are release merge work per the shared design.
- Retained records: `world.recordedEvents` keeps its owner and consumer (`js/events.js`, feeding replay). This phase changes only when an entry lands: a rejected event now leaves no entry. No new stored field, log or receipt is added.

**Touched files:**
<!-- touched-files:start -->
- `js/events.js` - changed: `recordEvent` applies the stamped event before pushing it; doc comment reorder wording.
- `check.mjs` - changed: rejected `move` after release throws and leaves the recorded count at 3.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/phases/C2-tools-camera-and-touch.md` - changed: merged eight-case contract, pin delegation at merge, apply-before-push, whole-event replay copies.
- `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md` - changed: seam lines for the recorder order, the merge-joined `pin`/`unpin` cases, and `targetId` naming.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT add a `pin` or `unpin` case, a pin helper, or an import of one on this branch. The helpers live in plan-d's `js/cloth.js`; the two cases join `applyEvent` at the release merge.
- MUST NOT change any `applyEvent` case body, the stamped-object shape, or the `unknown event type` throw. Passing events record and apply exactly as on the landed code.
- MUST NOT record a rejected event by any path: no push before apply, no catch-and-push, no compensation entry.
- MUST NOT touch the serializer: no version 2 shape, no live-id writing, no combined id validation, no particle-id endpoints. Those rules are release merge work.
- MUST NOT copy the plan-d branch's `js/events.js` or any plan-d code into this branch. No commits move between branches.
- MUST NOT change the 24 pixel grab radius, `KIND_COLORS`, the grab mark, or the grab-order check value `143.75`.
- MUST NOT add a build step, backend, dependency or external asset; every path stays relative (hard invariant 1).
- MUST NOT edit `js/app.js`, `js/main.js`, `index.html`, `style.css` or `serve.py`.

**Tests:**
- New/changed/deleted: `check.mjs` - the recorded grab block gains the rejected-event assertion from step 5. Zero new test functions, no block deleted or weakened (the phase maximum of three new test functions in REPO-RULES section 3a is not used).
- Fast gate: `node check.mjs`, `node --check` on every `js/` file and on `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load (desktop width and phone width), because `js/events.js` changes and the page loads it through the pointer drag. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs`: it prints `ok`, including the grab block asserting that the rejected `move` left exactly three recorded events.
- Take the `toy-physics-serve` lock, serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>`, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters. Drag a body with the pointer and confirm it follows toward the pointer and the grab mark shows, as in C1. Stop only the server process this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `recordEvent` applies the stamped event before pushing it, so a rejected event throws with `world.recordedEvents` unchanged; passing grab, move and release events record and apply exactly as on the landed code.
- [ ] `applyEvent` is unchanged: three cases, `targetId` lookup, unknown-type throw, no `pin`/`unpin` case and no pin import on this branch.
- [ ] The held C2 detail names the merged eight-case contract, the merge-supplied pin delegation, apply-before-push recording and whole-event replay copies, and `full-plan.md` seam lines match the landed `targetId` contract.
- [ ] No serializer, version, id-validation or endpoint change exists anywhere in the diff.
- [ ] Test budget respected (REPO-RULES section 3a); receipt reports functions added/deleted (zero and zero).
- [ ] Fast phase gate and the browser load conditional gate pass; slow gates: none.
- [ ] No `docs/` page changes; none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence.
- [ ] On passing evidence: compress this file into `phases/done/C2r3-apply-before-record.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** a rejected event leaves nothing in `world.recordedEvents` on plan-c, passing events behave exactly as landed, and the held C2 detail records the merged eight-case contract with `pin`/`unpin` delegation and whole-event replay copies assigned to the release merge.
