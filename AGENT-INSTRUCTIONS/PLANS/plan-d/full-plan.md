# Scenarios, Persistence and Replay Plan

> **Status:** scoped forward plan on branch `plan-d`.
> **Scope:** scenarios, persistence and replay: seeded presets including the `Stress` preset, save slots, export, import and deterministic replay (`docs/requirements.md` item 13 and items 43 to 56), and `docs/scenarios.md`, this plan's part of item 67.
> **Out of scope:** cloth and rigid physics (the cloth and rigid-body plans); drag tools, camera and the recording of pointer events (the interaction plan); performance counters and polish (the polish plan).
> **Target:** a static playground in which a saved scenario replays to identical positions at a given tick.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| D1 | Seeded presets and exact reset | done | standard | - | `phases/done/D1-seeded-presets-and-exact-reset.md` | five named presets and `Stress` build from the seed and reset reproduces the selected preset's tick zero | gates green, browser load switches presets |
| D2 | Save, load, export and import | done | standard | D1 | `phases/done/D2-save-load-export-and-import.md` | named slots and JSON export and import round trip a scenario with its paused or playing state | gates green |
| D3 | Deterministic replay and scenario stats | done | standard | D2 | `phases/done/D3-deterministic-replay-and-scenario-stats.md` | replay from a replay record reproduces positions at a tick | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| P4 | Survey remediation | done | standard | D3 | `phases/done/P4-survey-remediation.md` | survey findings 1-7 fixed: §3a-clean tests and small coverage additions, density validation, wrapped Export, guarded storage access, own-property slot save, docs and comment accuracy | gates green; survey remediation accepted |
| UT | User test | done | - | SV | - | the browser stories pass: run each preset, reset reproduces the selected preset, save and load a slot, export and import, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| P5 | User test remediation | done | standard | UT | `phases/done/P5-user-test-remediation.md` | user test problems P1-P5 are fixed: cloth presets visibly move, Stack corner stays visible as a stack, resting bodies are not clipped, the toolbar holds still as counters change, and Load keeps the Preset selector and Reset in step | gates green; user test problems verified |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Scenarios live in a new `js/scenarios.js`. This plan owns the serialization seam in `js/world.js`: `serializeWorld(world)` and `deserializeWorld(data)` beside `createWorld`, reading and writing `settings`. Adding them is a parallel edit to a file the cloth and rigid-body plans also edit, resolved at merge.
- The interaction plan reads the same `settings` seam as its read side.
- The interaction plan edits app state in `js/app.js` and the panel in `index.html`. This plan edits the same files. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. `js/main.js` is also edited in parallel by the interaction and polish plans; those edits are ordinary parallel work resolved at merge.
- Serialization copies every plain field of each particle, constraint and body, writing a constraint's endpoints as particle ids, so fields any part of the playground adds save without a change here.

**Seams the starting tree provides.** This plan owns the saving and replay side:
- `settings` on the world: saved and restored whole.
- Ids and `world.nextId`: constraint endpoints and events name particles and bodies by `id`, and a save carries `nextId`.
- `makeFallingCircle(world, position, radius)` and `makeClothPatch`, plus `createOpeningState`: preset builds call them; the opening preset delegates to `createOpeningState`.
- `recordEvent`, `applyEvent` and `world.recordedEvents` in `js/events.js`: replay calls `applyEvent` for each recorded event, whatever its type. This plan's checks use the starting `pin` and `unpin` types.
- `world.grab` and `world.recordedEvents` are not part of a saved scenario; a load clears both.
- `hooks.onReset()` and `hooks.onTogglePause(paused)` from `mountApp`: Reset rebuilds the selected preset, and a load sets the paused or playing state through the same app state, keeping the Pause button's `aria-pressed` in step.
- The starting panel in `index.html`: this plan's controls (preset select, save, load, export, import, replay) go in the `scenarios` group, and its counts go in the `section.readout` region.

## Starting state

`js/world.js` holds `createWorld(seed, width, height)`, `createOpeningState(world)` and `stepWorld(world)`. The world carries `seed`, `rng`, `tick`, `width`, `height`, `nextId`, `grab: null`, `recordedEvents: []`, `settings`, `particles`, `constraints` and `bodies`. `js/events.js` holds `recordEvent` and `applyEvent` for `pin` and `unpin`. `js/app.js` holds `mountApp(document, hooks)`, keeps its own paused flag behind the Pause button, and wires Pause and Reset; `js/main.js` keeps the paused flag the frame loop reads and rebuilds the opening world on reset.

## Scoped phases

### D1 - Seeded presets and exact reset

`js/scenarios.js` exporting `PRESETS`, a list of `{ name, build }` with five named presets and a `Stress` preset of 2,000 seeded circles through `makeFallingCircle`; a preset `<select>` in the `scenarios` panel group with the opening preset selected at page load; Reset rebuilds the selected preset (items 43, 44, 53 and 55).

### D2 - Save, load, export and import

Named `localStorage` slots, JSON export to a download, and JSON import with a loud error on data with a bad shape or version (items 45 to 48). A saved scenario carries the format version, seed, tick, `nextId`, settings, particles, constraints with their endpoints and rest lengths, bodies, the paused or playing state and the preset name (items 13 and 49); it never carries `world.grab` or `world.recordedEvents`, and a load clears both. A load restores the paused or playing state on the page (item 54). Loading or importing selects the saved scenario's preset in the Preset list so Reset rebuilds that preset; Replay on a loaded or imported scenario still reports that a Reset is needed first.

### D3 - Deterministic replay and scenario stats

A replay record is `{ seed, preset, events }`: the seed, the name of the preset the run was built from, and `world.recordedEvents` since that build. Replay builds `createWorld(seed, width, height)` plus that preset and steps it, applying each event through `applyEvent` before the step of its tick (items 50 and 51). A run that began at a load or import has no preset base, so Replay reports that a Reset is needed first. The headless check records `pin` and `unpin` events during a run and asserts the replay matches positions at the checked tick (item 56). The stats readout, the starting `section.readout` region, shows per-scenario body and particle counts and elapsed ticks (item 52). `docs/scenarios.md` describes presets, saving, import and export, and replay as built.

### P4 - Survey remediation

Fix findings 1 to 7 in `findings/closing-survey-2026-12-21.md`: throw-only, representative validation assertions and small inline coverage additions in `check.mjs` (0 new test functions); finite-number `density` validation in `js/world.js`; Export wrapped in the error line and storage access inside the mount guard in `js/app.js`; own-property slot saving in `js/scenarios.js`; and the `docs/scenarios.md` and `js/app.js` comment accuracy fixes. Standard gate.

### P5 - User test remediation

Fix problems P1 to P5 in `user-stories/report.md`, all treated as real non-interactive user-test problems: P1 `Cloth drape` (and the Opening cloth) must visibly move as the simulation runs; P2 `Stack corner` must keep its 5x5 stack of 25 circles visible after running rather than collapsing into one row; P3 resting bodies must be fully visible above the world floor at desktop default view; P4 the toolbar must hold still while the readout counter widths change; P5 after Load the Preset selector must not stay stale and Reset must not rebuild an unrelated earlier preset instead of the loaded scenario's preset. Where a reported problem conflicts with an earlier plan sentence (for example the D2 rule that loading never changes the selected preset), the user's declaration that the problem is real governs; update the affected docs to match. The user test is closed and not retried; no shadow session is started. Standard gate.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the scenarios module, the serialization seam, the preset panel and the replay path, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey results await the user's acceptance, and a remediation phase follows when findings need work. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: switching presets and saving, loading, exporting and replaying scenarios through the panel, and seeing the rebuilt scene.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the interaction plan. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. This plan owns `serializeWorld` and `deserializeWorld` in `js/world.js`; the interaction plan names the `settings` seam as its read side.
