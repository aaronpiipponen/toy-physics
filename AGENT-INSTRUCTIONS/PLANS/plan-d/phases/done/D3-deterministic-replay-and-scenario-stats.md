## Phase D3 - Deterministic replay and scenario stats

**Status:** done.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`).

Frozen contract later phases depend on:

- `js/events.js` exports `applyEvent(world, event)` and `recordEvent(world, event)` for `pin` and `unpin` only. `applyEvent` throws on an unknown type or a non-integer or out-of-range particle index, and writes `world.particles[event.index].pinned`. `recordEvent` applies through `applyEvent` first, then pushes `{ tick: world.tick, type, index }` onto `world.recordedEvents` and returns it, so an invalid event is neither applied nor recorded.
- `js/world.js` `createWorld` includes `recordedEvents: []`. `serializeWorld` carries no events field, and `deserializeWorld` builds through `createWorld`, so a loaded world holds an empty recorded-events list.
- `js/scenarios.js` exports `replayScenario(record, width, height)` for an in-memory record `{ seed, preset, events, tick }`. A bad shape (non-object record, non-number seed, non-array events, or a tick or event tick that is not an integer in range) throws `replay record has a bad shape`; an unknown preset name throws `unknown preset "<name>"`. It builds `createWorld(record.seed, width, height)` plus the preset build, applies each event through `applyEvent` before the step of its tick and events at `record.tick` after the loop, steps with `stepWorld`, and returns the world with an empty `recordedEvents` list.
- `js/main.js` tracks `replayBase = { seed, preset }`, set by `buildSelectedPreset` and cleared by load and import. `onReplayScenario` throws `reset a preset before replay` when there is no base; otherwise it rebuilds from the live world's recorded events and tick, restores the events onto the replayed world so replay can run again, replaces the world, and clears the frame accumulator without touching the paused state, the selected preset or the canvas size.
- `index.html` holds the `replay-button` in the `scenarios` panel group after the import input and before `scenario-status`. `js/app.js` wires it through `hooks.onReplayScenario`, writing `replayed scenario` on success and the error message on failure to the status output.
- The pre-existing counter row (`counter-tick`, `counter-bodies`, `counter-particles`, `counter-constraints`, written by `update(world)` in `js/app.js`) is the stats readout. No second readout or stats store exists.
- `check.mjs` proves a recorded pin and unpin replay re-serializes identically at tick 160, an empty replay at tick 0 equals a fresh build, the replayed and loaded worlds hold no recorded events, and loud throws for an unknown preset, an out-of-range event tick, an out-of-range recorded index and an unknown event type.
- `docs/scenarios.md` describes presets, saving and loading, export and import, replay and counters as built.
