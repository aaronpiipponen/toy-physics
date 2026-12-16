## Phase D4 - Survey remediation: import validation and replay size

**Status:** done.
**Depends on:** D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`) and D2 (`phases/done/D2-save-load-export-and-import.md`).

Frozen contract later phases depend on:

- `js/world.js` `deserializeWorld(data)` accepts only finite numbers (`isNumber` is `Number.isFinite`) and throws the existing `invalid scenario field: <field>` error naming the offending field. Non-finite values (`NaN`, `Infinity`, `1e999` through JSON) fail on import and leave the displayed scene in place.
- Structural checks beside the finite checks: `tick`, `width`, `height` and `settings.constraintIterations` must be integers and at least 0. `bodies.radius` must be greater than 0. `constraints.rest` must be at least 0, and a zero rest loads as 0. No other field carries a range check, extra `settings` keys survive the round trip whole, and every shape `serializeWorld` writes still deserializes.
- `js/main.js` `buildSelectedPreset()` stores `replayBase = { seed, preset, width, height }` from the built world and assigns `accumulator = 0`, covering Reset and preset change. The `accumulator` declaration sits above the first `buildSelectedPreset()` call. `onReplayScenario` passes `replayBase.width` and `replayBase.height` to `replayScenario`. The resize handler updates only the live world size and never `replayBase`, so Replay rebuilds at the build-time size after a window resize.
- `check.mjs` asserts loud throws for non-finite and structurally bad tick, width, height, constraintIterations, a particle position, a body velocity, radius 0 and negative, and rest negative; asserts a zero rest loads; and asserts `replayScenario` at 480 by 270 returns a width-480 world whose serialization differs from the 960 by 540 replay. Zero new test functions.
- `docs/scenarios.md` names bad numbers in the import paragraph and the build-time size in the replay paragraph.
