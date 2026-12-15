# Scenarios, Persistence and Replay Plan

> **Status:** scoped forward plan on branch `plan-d`.
> **Scope:** scenarios, persistence and replay: seeded presets, save slots, export, import and deterministic replay (`docs/requirements.md` items 43 to 56).
> **Out of scope:** cloth and rigid physics (the cloth and rigid-body plans); drag tools and camera (the interaction plan); performance polish (the polish plan).
> **Target:** a static playground in which a saved scenario replays to identical positions at a given tick.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| D1 | Seeded presets and exact reset | active | standard | - | `phases/D1-seeded-presets-and-exact-reset.md` | five presets build from the seed and reset reproduces the opening state | gates green, browser load switches presets |
| D2 | Save, load, export and import | planned | standard | D1 | - | named slots and JSON export and import round trip a scenario | gates green |
| D3 | Deterministic replay and scenario stats | planned | standard | D2 | - | replay from seed plus events reproduces positions at a tick | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Scenarios live in a new `js/scenarios.js`. This plan owns the serialization seam in `js/world.js`: `serializeWorld(world)` and `deserializeWorld(data)` beside `createWorld`, reading and writing `settings`.
- The interaction plan reads the same `settings` seam as its read side.
- The interaction plan edits app state in `js/app.js` and the panel in `index.html`. This plan edits the same files. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`, with `settings` on the world. `js/app.js` holds `mountApp(document, hooks)` and the Pause and Reset wiring.

## Scoped phases

### D1 - Seeded presets and exact reset

`js/scenarios.js` exporting `PRESETS`, a list of `{ name, build }` with five presets; a preset `<select>` in `index.html`; Reset rebuilds the selected preset.

### D2 - Save, load, export and import

Named `localStorage` slots, JSON export to a download, and JSON import with a loud error on bad data. A saved scenario carries seed, bodies, particles, constraints, settings, the paused or playing state and a format version, and a load restores the paused or playing state on the page (item 54).

### D3 - Deterministic replay and scenario stats

Replay from seed plus recorded events, identical positions at a tick, and per-scenario counts and elapsed ticks in the stats readout. The recorded events are the interaction plan's pointer events (grab, move, release, add body, add cloth, erase); replay applies each at its tick.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the scenarios module, the serialization seam, the preset panel and the replay path, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: switching presets and saving, loading, exporting and replaying scenarios through the panel, and seeing the rebuilt scene.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the interaction plan. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. This plan owns `serializeWorld` and `deserializeWorld` in `js/world.js`; the interaction plan names the `settings` seam as its read side.
