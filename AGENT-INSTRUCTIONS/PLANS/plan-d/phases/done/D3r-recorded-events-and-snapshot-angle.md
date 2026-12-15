## Phase D3r - Recorded events and snapshot angle

**Status:** done.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`).

## Frozen contract

- `createWorld(seed, width, height)` in `js/world.js` returns a world carrying `recordedEvents: []` beside `bodies`, set before `createOpeningState(world)` runs. Every world built through `createWorld`, including the one `deserializeWorld` builds, carries the empty array.
- Recorded events never enter a saved scenario. `serializeWorld` writes an explicit field list, `SCENARIO_VERSION` stays 1 on this branch, and saved body entries stay `kind`, `position`, `velocity` and `radius`.
- `snapshot(world)` in `check.mjs` copies each body entry as `{ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }` beside the unchanged particle mapping. On this branch bodies carry no `angle` or `angularVelocity`, so the copied values are `undefined` and `JSON.stringify` drops them from both sides of every comparison. This is the merged snapshot shape held D3 replay adopts.
- No serializer change, no replay function, no event module, no stats UI and no docs page landed in this phase.
