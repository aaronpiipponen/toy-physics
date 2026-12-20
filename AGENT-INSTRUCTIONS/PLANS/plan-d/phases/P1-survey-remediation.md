## Phase P1 - Survey remediation

**Status:** active.
**Depends on:** the accepted closing survey `findings/2026-12-20-closing-survey.md`, D2 (`phases/done/D2-save-load-export-and-import.md`), D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`) and D3r2/D3r3 (`phases/done/`).
**Scope:** fix closing survey findings 1 to 5: `docs/scenarios.md` wording for fixed Opening placements and slot-name whitespace trimming, duplicate particle/body id rejection in `deserializeWorld`, the loaded constraint-count assertion in `check.mjs`, and extra plain-field round-trip assertions in `check.mjs`. No UI, no new test functions and no other validation expansion. The other survey findings stay as recorded in the note.
**Gate level:** standard - `js/world.js` validation behavior, inline check assertions and a documentation page change.
**Simplicity statement:** `deserializeWorld` validates only the existing fields plus duplicate ids across particles and bodies. Other unknown fields stay unvalidated and copy through `clonePlain` as before. No recovery path, secondary schema, legacy format or extra field validation is added; invalid records still throw one clear `Error` before building anything.

**Current state (verified):**
- `js/world.js:108-156` - `deserializeWorld(data, width, height)` validates the record object, `version === 1`, finite `seed`, `tick` and `nextId`, `settings` object and current settings keys, the three arrays, particle fields (`id`, `position`, `previous`, `pinned`), body fields (`id`, `position`, `velocity`, `radius`) and constraint `rest` and endpoint ids against the `particleIds` set; it never checks for duplicate ids. Validation runs before `createBaseWorld` at line 142.
- `js/world.js:133` - `particleIds = new Set(data.particles.map((particle) => particle.id))` is used only for constraint endpoint validation; there is no shared particle/body id set.
- `js/world.js:85-107` - `serializeWorld(world)` copies settings, particles and bodies with `clonePlain`, and constraints with `clonePlain({ ...constraint, a: constraint.a.id, b: constraint.b.id })`; `deserializeWorld` copies settings, particles, bodies and constraints with `clonePlain`. The `deserializeWorld` doc comment (lines 100-107) lists the validation conditions.
- `js/scenarios.js:69-88` - `PRESETS` has six entries; the `Opening` preset calls `createOpeningState(world)` (fixed placements at `js/world.js:159-165` and consumes no `world.rng`), and the other five presets place content from `world.rng`.
- `js/main.js:62-74` - `onSaveScenario(name)` trims `name`, rejects an empty trimmed name with `Enter a slot name.`, and stores under `SLOT_PREFIX + trimmed`.
- `check.mjs:107-178` - the serialization fixture builds `Opening`, steps 5 ticks, sets `savedWorld.settings.gravityY = 500`, serializes, JSON round-trips, loads and compares counts, positions, constraints and 30-tick lockstep positions. The constraint loop at lines 158-170 runs over `loadedWorld.constraints.length` without first comparing that length with `savedWorld.constraints.length`. No extra plain fields are set or asserted.
- `check.mjs:180-222` - `badRecordCases` holds inline `[label, mutate]` entries checked in a loop; it has no duplicate-id cases. No test functions exist.
- `docs/scenarios.md:7-9` - "Selecting a preset builds its seeded scene at tick zero..." and "Each preset builds its scene from the world seed." are inaccurate for `Opening`.
- `docs/scenarios.md:13` - Save wording says "store the active scenario in the browser's local storage under that name" without the trimming behavior.

**Read first (do not invent):**
- `js/world.js` - `serializeWorld(world)`, `deserializeWorld(data, width, height)`, `clonePlain(value)`, `isPlainObject(value)`, `fail(message)`; edit only `deserializeWorld` validation and its doc comment.
- `js/main.js` - `onSaveScenario(name)` lines 62-74 confirms trimming.
- `js/scenarios.js` - `PRESETS` lines 69-88 and each `buildX` function confirm which presets use `world.rng`.
- `check.mjs` - top-level inline script, `savedRecord`, `parsedRecord`, `loadedWorld`, `badRecordCases`; no test functions and no new top-level identifiers needed.
- `docs/scenarios.md` - the user page to update, following `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
- `findings/2026-12-20-closing-survey.md` - findings 1 to 5 and the remediation paragraph.

**Build plan:**
1. `js/world.js`, `deserializeWorld` - after the particle and body validation loops (after line 132) and before the `particleIds` declaration (line 133), add one shared-id validation over `[...data.particles, ...data.bodies]` using a new local `Set` (for example `entityIds`): if the set already has `entity.id`, call `fail("particle and body ids must be unique")`; otherwise add the id. Keep the existing per-particle and per-body field checks and the existing `particleIds` set for constraint endpoint validation. Do not validate or alter any other field.
2. `js/world.js`, `deserializeWorld` doc comment - add duplicate particle/body ids to the list of conditions that throw before building anything.
3. `check.mjs`, serialization fixture before `serializeWorld(savedWorld)` - set one extra plain field on each serialized plain object: `savedWorld.settings.extraSetting = "kept"`, `savedWorld.particles[0].extraParticle = "kept"`, `savedWorld.constraints[0].extraConstraint = "kept"` and `savedWorld.bodies[0].extraBody = "kept"`.
4. `check.mjs`, after `savedRecord` is produced - throw when any of the four extra fields is missing or changed on `savedRecord` (`savedRecord.settings.extraSetting`, `savedRecord.particles[0].extraParticle`, `savedRecord.constraints[0].extraConstraint`, `savedRecord.bodies[0].extraBody`).
5. `check.mjs`, after `parsedRecord` is built - throw when any of the same four extra fields is missing or changed on `parsedRecord`.
6. `check.mjs`, after the loaded constraint loop (after line 170) - throw when any of the same four extra fields is missing or changed on `loadedWorld` (`loadedWorld.settings.extraSetting`, `loadedWorld.particles[0].extraParticle`, `loadedWorld.constraints[0].extraConstraint`, `loadedWorld.bodies[0].extraBody`). The extra constraint field stays beside the resolved endpoint objects.
7. `check.mjs`, before the loaded constraint loop (after the entity count and position assertion at lines 151-157) - throw when `loadedWorld.constraints.length !== savedWorld.constraints.length`.
8. `check.mjs`, `badRecordCases` - add three inline entries in the existing array: `"a duplicate particle id"` setting `bad.particles[1].id = bad.particles[0].id`, `"a duplicate body id"` setting `bad.bodies[1].id = bad.bodies[0].id`, and `"a body id that names an existing particle"` setting `bad.bodies[0].id = bad.particles[0].id`. The existing loop then proves each duplicate throws an `Error` with a non-empty message.
9. `docs/scenarios.md`, `Built-in presets` - change the "its seeded scene" wording to "its scene" and replace line 9 with accurate wording: **Opening** uses fixed placements, and the other five presets place their content from the world seed; a preset animates from its built state.
10. `docs/scenarios.md`, `Saving, exporting and importing` - state in the Save paragraph that **Save** trims surrounding whitespace from the slot name before storing it, and that `Enter a slot name.` appears when the trimmed name is empty. Leave the rest of the page accurate as it is.

**Callers / wiring to update:**
- `js/main.js:75-86` and `js/main.js:119-125` (through `applyScenario` at `js/main.js:131-141`) and `js/scenarios.js:104-112` - callers of `deserializeWorld`/`deserializeScenario` need no edit; they already catch and show `error.message` in `#scenario-message`, so the new duplicate-id error surfaces through the existing path.
- No other caller, import or wiring change.

**Config / schema / migrations:**
- None. The record shape stays version 1 and no config key changes.
- Retained records and their named consumer/owner: none new.

**Touched files:**
<!-- touched-files:start -->
- `js/world.js` - changed: reject duplicate particle/body ids in `deserializeWorld` validation and name the condition in its doc comment
- `check.mjs` - changed: add loaded constraint-count assertion, extra plain-field round-trip assertions and duplicate-id bad-record cases in the existing inline script
- `docs/scenarios.md` - changed: Opening fixed placements wording and slot-name whitespace trimming note
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add test functions; `check.mjs` stays one top-level inline script. Do not add new top-level identifiers unless needed; none are needed for these edits.
- Do not expand validation beyond duplicate particle/body ids. Keep the D2 validation scope (current fields only; other settings keys and per-kind fields stay unvalidated), the record shape and version, and omitted `rng`, `grab`, `recordedEvents`, `width`, `height` and `paused` behavior.
- Duplicate id means the same `id` in the shared particle/body id space: two particles, two bodies, or one of each. Constraint endpoints still must name a particle.
- Do not edit `docs/requirements.md` item 43, `js/main.js`, `js/app.js`, `index.html`, `style.css`, `js/scenarios.js` or `js/events.js`.
- Keep `js/world.js` DOM-free; no build step, dependency, external asset, absolute path or network call.
- Docs prose follows the documentation style guide: present tense, current behavior only, no plan ids, history words or backstory. Do not update `docs-pass.md`.

**Tests:**
- New/changed/deleted: `check.mjs` - no test functions added or deleted (0/0). Extend the existing serialization fixture with the four extra fields and their assertions after serialize, JSON round trip and load, the loaded constraint-count assertion, and the three duplicate-id entries in `badRecordCases`. Existing assertions stay intact and unweakened; the test budget (REPO-RULES §3a) is not exceeded.
- Fast gate: `node check.mjs` must print `ok`; `node --check` once per changed `js/` file (`js/world.js`) and for `check.mjs`; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser-load gate required because `js/world.js` changed (`AGENT-INSTRUCTIONS/LOCAL/gates.md`). Take the `toy-physics-serve` lock, serve the root on port 8912 from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with the implementation worktree's own server PID captured, open the page at desktop width and phone width, confirm the counters move and zero console errors, and inspect screenshots. Stop only the server process started in this session, confirm the port no longer listens, and release the lock. Sole execution owner: phase implementer.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance. The headless check proves the duplicate-id rejection, constraint-count assertion and extra-field round trip; the browser-load gate proves the changed `js/world.js` loads on the page with zero console errors; the documentation change is proven by rereading `docs/scenarios.md` against `js/scenarios.js` and `js/main.js`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `deserializeWorld` rejects duplicate particle ids, duplicate body ids and a particle id shared with a body, throwing before building anything, with the doc comment stating it.
- [ ] `check.mjs` asserts the loaded constraint count equals the saved constraint count before its constraint loop, asserts the four extra plain fields through serialize, JSON round trip and load, and has the three duplicate-id bad-record cases.
- [ ] `docs/scenarios.md` states fixed Opening placements and seeded placement for the other five presets, and slot-name whitespace trimming with the empty trimmed name message; no other page is stale or wrong.
- [ ] Named checks pass; `node check.mjs` prints `ok`; fast phase gate passes.
- [ ] Browser-load gate passes at desktop and phone width on port 8912 with the lock and own server PID handled cleanly; its evidence is in the receipt.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports 0 test functions added and 0 deleted.
- [ ] Named `docs/` page updated in this change and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/P1-survey-remediation.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** survey findings 1 to 5 are fixed, gates are green, and the closing survey remediation is ready for the survey acceptance and the user-test row.
