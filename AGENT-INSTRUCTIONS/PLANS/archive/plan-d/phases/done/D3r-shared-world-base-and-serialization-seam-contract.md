## Phase D3r - Shared world base and serialization seam contract

**Status:** done.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`.
**Gate level:** minimal.
**Verified head:** `843f0f583fee14c0ac0ffd56d9d07373c9948c57` on branch `plan-d`.

**Contract:**
- `js/world.js` keeps `createBaseWorld(seed, width, height)` as the one module-local base-world builder with settings defaults `{ gravityY: 900, damping: 0.99, constraintIterations: 3 }`; `integrateParticles` reads only `gravityY` and `damping`.
- `js/world.js` `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(seed, width, height))`; `createOpeningState(world)` is the one opening-scene builder and holds one cloth patch at `{ x: 120, y: 60 }` with 10 columns, 6 rows and spacing 28 plus three falling circles at `{ x: 200, y: 80 }` radius 18, `{ x: 320, y: 40 }` radius 14 and `{ x: 420, y: 120 }` radius 22.
- `js/world.js` `serializeWorld(world)` and `deserializeWorld(data, width, height)` keep the D2 record shape `{ version: 1, seed, tick, nextId, settings, particles, constraints, bodies }` and validation. Serialization copies `settings` whole and every plain field of each particle, constraint and body, writing constraint endpoints as particle ids under `a` and `b`. Deserialization checks a plain record object, version `1`, finite `seed`, `tick` and `nextId`, a plain `settings` object with finite `gravityY`, `damping` and `constraintIterations`, arrays for `particles`, `constraints` and `bodies`, required particle and body fields, constraint `rest` and endpoint ids present in `particles`. It validates no other settings key and no per-kind field. It rebuilds through `createBaseWorld(data.seed, width, height)` with resolved constraint endpoints, fresh seeded `rng`, `grab: null` and `recordedEvents: []`.
- The branch carries no plan-a particle kinds, `pinned` soft-body loop, rope, stretch-limit field, `settings.kinds`, `settings.wind` or later plan-a settings keys, and no code depending on plan-a's branch. In `js/cloth.js` particles carry `id`, `position`, `previous` and `pinned` with no `kind` field; `js/bodies.js` uses `kind: "circle"` only as a body kind.
- `js/scenarios.js` exports only `PRESETS` (six `{ name, build }` entries in panel order `Opening`, `Cloth drape`, `Rope drop`, `Ball rain`, `Stack corner`, `Stress`), `serializeScenario` and `deserializeScenario`; no replay helper exists and the module imports neither `createWorld`, `stepWorld` nor `applyEvent`.
- `js/main.js` `rebuild()` builds through `createWorld(SEED, canvas.width, canvas.height)` plus `preset.build(world)`; `applyScenario(data)` validates through `deserializeScenario`, replaces `world`, clears `accumulator`, restores paused state through `controller.setPaused(loaded.paused)` and clears the message. Neither `js/main.js`, `js/app.js`, `index.html` nor `js/events.js` carries a replay path, replay hook, preset-base state or Replay control.
- `check.mjs` carries no replay import or assertion and keeps the `Cloth drape` serialization fixture; `docs/scenarios.md` does not exist; `docs/` holds only `docs/requirements.md`; `docs-pass.md` is `None.`

**D3 scope kept intact:**
- D3 keeps the replay record `{ seed, preset, events }` rebuilt through `createWorld(seed, width, height)` plus the named preset and stepping, with each recorded event applied through `applyEvent` before the step of its tick (items 50 and 51).
- A run that began at a load or import has no preset base, so Replay reports that a Reset is needed first.
- D3 adds the Replay control in the `scenarios` group, the `js/app.js` and `js/main.js` wiring, the headless `check.mjs` assertions recording `pin` and `unpin` events and verifying replay positions at the checked tick (item 56), and adapts the existing `check.mjs` serialization fixture from `Cloth drape` to `Opening` so it exercises both bodies and cloth constraints. D3 also proves that the existing `section.readout` shows per-scenario body and particle counts and elapsed ticks (item 52), and creates `docs/scenarios.md` describing presets, saving, import, export, replay and the readout as built (item 67).
- D3 adds no persisted replay record, no second event type, no second serialization record and no plan-a field or builder. Concrete signatures, wiring names and error behavior are settled in D3's fresh detail.

**Merged target seam contract (release merge):**
- `createBaseWorld(seed, width, height)` is the one module-local base-world builder, with settings defaults `{ gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: -200, y: 0 } }` plus any settings key later plan-a phases add.
- `createWorld(seed, width, height)` returns `createOpeningState(createBaseWorld(seed, width, height))`; `createOpeningState(world)` is the one opening-scene builder holding plan-a's two cloth patches, pinned soft-body loop, rope and three falling circles after A2 lands.
- `serializeWorld` and `deserializeWorld` sit beside `createWorld` with D2's record shape and validation, copying `settings` whole and every plain field of each particle, constraint and body with constraint endpoints as particle ids, so plan-a's particle `kind`, `pinned`, `{ a, b, rest }` constraints, `settings.kinds`, `settings.wind` and later settings keys round-trip generically with no schema change. D2's validation stays as it is.
- `replayScenario` and the live `rebuild()` build only through `createWorld(seed, width, height)` plus `preset.build(world)`, so both paths consume the same rng sequence and preset builds and replay stay deterministic from the seed. `PRESETS` stay plan-d's presets in `js/scenarios.js`; plan-a does not touch `js/scenarios.js`.
- `check.mjs` keeps the union of both plans' assertions with each plan's own fixtures and style: plan-a's particle, constraint, wind and cloth checks and plan-d's preset, serialization and replay checks. D3's `Opening` serialization fixture exercises plan-a's particle kinds and constraints generically after merge.

**Merge-only work assigned to the release merge-resolution pass:**
- Form `createBaseWorld` from plan-a's `createWorld` object literal with the union of both plans' settings defaults, make `createWorld` return `createOpeningState(createBaseWorld(...))`, keep plan-d's `serializeWorld`/`deserializeWorld` beside it, and merge the `check.mjs` assertions as the union above. This work runs at the release merge, not in D3r or D3.

**Invariants kept:**
- No repository file was created, changed or deleted; no branch commit was made; the worktree stayed unchanged at `843f0f5`.
- No replay helper, Replay control, replay wiring, preset-base state, replay assertion, test function or docs page was added; `PRESETS`, `SCENARIO_VERSION`, the slot format, `serializeWorld`/`deserializeWorld` validation and `createOpeningState` stayed unchanged.
- One module-local base-world builder, one opening-scene builder and one serialization seam. No build step, dependency, external asset, absolute path or network call was added. All randomness stays in `js/rng.js` under the world seed and the simulation stays fixed-tick.

**Recorded run and gates:**
- Receipt revision `843f0f5..843f0f5`. Fast gate on the unchanged head: `node check.mjs` printed `ok`; `node --check` passed for every file in `js/` and for `check.mjs`; `python3 -m py_compile serve.py` passed; `git diff --check` was clean; `git status --short` was empty. No conditional or slow gate was triggered; no test function was added or deleted.
- Read-only contract checks confirmed the current state above and `test ! -e docs/scenarios.md` succeeded.

**Guarantees later phases rely on:**
- The merge-only reshape of `createBaseWorld`, the opening-state union and the `check.mjs` assertion union is assigned to the release merge-resolution pass, with the target seam contract recorded above.
- D3 is ready to be detailed fresh from current code, keeping its replay, Replay control, readout proof and `docs/scenarios.md` work, building only through `createWorld(seed, width, height)` plus `preset.build(world)`.
