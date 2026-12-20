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
| D2r | Controller app state and paused transition | done | standard | D1 | `phases/done/D2r-controller-app-state-and-paused-transition.md` | `mountApp` returns the controller with `update` and `setPaused`, `js/main.js` owns the paused state, and the D1 preset select and rebuild path keep working | gates green, browser load switches presets and toggles Pause |
| D2 | Save, load, export and import | done | standard | D2r | `phases/done/D2-save-load-export-and-import.md` | named slots and JSON export and import round trip a scenario with its paused or playing state | gates green |
| D3r | Shared world base and serialization seam contract | done | minimal | D2 | `phases/done/D3r-shared-world-base-and-serialization-seam-contract.md` | plan-d's branch matches the shared seam contract: module-local `createBaseWorld` settings defaults, `createWorld` through `createOpeningState(createBaseWorld(...))`, D2 `serializeWorld`/`deserializeWorld` validation and no plan-a fields, replay or docs yet; D3's replay, control, readout and docs work stays intact and the merge-only work is assigned to the release merge-resolution pass | gates green, contract recorded |
| D3r2 | Shared controller, panel and check contract | done | standard | D3r | `phases/done/D3r2-shared-controller-panel-and-check-contract.md` | `js/app.js` calls `setPaused(false)` once at mount with its doc comment updated, keeping the four-counter `update(world)` and plan-d's own frame accumulator; the merge-target controller, state, markup, style and check contract, the distinct `check.mjs` identifier rule and the D3 re-detail basis are frozen | gates green, browser load toggles Pause and restores paused state |
| D3r3 | Shared check script and replay solver contract | done | minimal | D3r2 | `phases/done/D3r3-shared-check-script-and-replay-solver-contract.md` | `check.mjs` stays one top-level script with no test functions, records the shared starting assertions, plan-b and plan-d branch blocks, the distinct identifier rule and the replay solver and sleeping contract with no replay code change, and assigns the release-merge world base and contacts seam to the release merge-resolution pass; D3 is re-detailed fresh from this contract | gates green, contract recorded |
| D3 | Deterministic replay and scenario stats | done | standard | D3r3 | `phases/done/D3-deterministic-replay-and-scenario-stats.md` | replay from a replay record reproduces positions at a tick, the Replay control replays a preset run and reports Reset needed after a load or import, the readout shows per-scenario counts and ticks, and `docs/scenarios.md` is created | gates green, browser load passes |
| D3r4 | Shared replay, tools and camera contract | done | minimal | D3 | `phases/done/D3r4-shared-replay-tools-and-camera-contract.md` | plan-d's branch at `70c14e2` matches the shared design's branch state; the merge-target controller, state and frame loop, events, panel/styles and check union contract, the viewport discipline, and the merge-only release merge-resolution assignment are frozen; no repository file changes and no branch commit | gates green, contract recorded |
| SV | Closing survey | done | - | - | - | the survey note `findings/2026-12-20-closing-survey.md` is accepted and its remediation P1 is done | the user accepts the survey results and its remediation is done |
| P1 | Survey remediation: docs wording, duplicate-id validation and scenario checks | done | standard | SV | `phases/done/P1-survey-remediation.md` | survey findings 1-5 are fixed: `docs/scenarios.md` is accurate for Opening and slot-name trimming, `deserializeWorld` rejects duplicate particle/body ids, and `check.mjs` asserts the loaded constraint count and generic extra plain-field round trip | gates green; survey note accepted |
| UT | User test | done | - | SV | - | the browser stories pass: run each preset, reset reproduces the selected preset, save and load a slot, export and import, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| P2 | User-test remediation: scenario panel, presets, rendering and export | done | standard | UT | `phases/done/P2-user-test-remediation.md` | all 14 problems in `user-stories/report.md` are fixed: long/empty slot-name and control layout (P1, P2, P4, P5, P7), visible scenario section grouping and page fit (P3, P6), phone-width layout and touch (P8), animated Rope drop, Cloth drape, Stack corner and Stress presets (P9, P10, P13, P14), observable Export download (P11), and consistent Preset selector after Load (P12) | gates green; all report problems resolved |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Scenarios live in a new `js/scenarios.js`. This plan owns the serialization seam in `js/world.js`: `serializeWorld(world)` and `deserializeWorld(data)` beside `createWorld`, reading and writing `settings`. Adding them is a parallel edit to a file the cloth and rigid-body plans also edit, resolved at merge.
- The interaction plan reads the same `settings` seam as its read side.
- The interaction plan edits app state in `js/app.js` and the panel in `index.html`. This plan edits the same files. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. `js/main.js` is also edited in parallel by the interaction and polish plans; those edits are ordinary parallel work resolved at merge.
- Serialization copies every plain field of each particle, constraint and body, writing a constraint's endpoints as particle ids, so fields any part of the playground adds save without a change here.
- Shared world seam with the cloth plan (`AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-d-D3.md`): `createBaseWorld` stays the one module-local base-world builder, `createWorld` keeps returning `createOpeningState(createBaseWorld(seed, width, height))`, and D3's replay builds only through `createWorld` plus the named preset's `build`. `serializeWorld` and `deserializeWorld` keep D2's validation, and plan-a's particle kinds, constraints, `settings.kinds` and `settings.wind` round-trip generically with no schema change. The union settings defaults for `createBaseWorld`, the merged opening scene and the union of both plans' `check.mjs` assertions belong to the release merge-resolution pass, recorded by D3r.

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

Named `localStorage` slots, JSON export to a download, and JSON import with a loud error on data with a bad shape or version (items 45 to 48). A saved scenario carries the format version, seed, tick, `nextId`, settings, particles, constraints with their endpoints and rest lengths, bodies, and the paused or playing state (items 13 and 49); it never carries `world.grab` or `world.recordedEvents`, and a load clears both. A load restores the paused or playing state on the page (item 54) and sets the selected preset and Preset selector to the scenario's stored preset, so Reset after a load or import rebuilds that preset.

### D3 - Deterministic replay and scenario stats

A replay record is `{ seed, preset, events }`: the seed, the name of the preset the run was built from, and `world.recordedEvents` since that build. Replay builds `createWorld(seed, width, height)` plus that preset and steps it, applying each event through `applyEvent` before the step of its tick (items 50 and 51). A run that began at a load or import has no preset base, so Replay reports that a Reset is needed first. The headless check records `pin` and `unpin` events during a run and asserts the replay matches positions at the checked tick (item 56). The stats readout, the starting `section.readout` region, shows per-scenario body and particle counts and elapsed ticks (item 52). `docs/scenarios.md` describes presets, saving, import and export, and replay as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the scenarios module, the serialization seam, the preset panel and the replay path, and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: switching presets and saving, loading, exporting and replaying scenarios through the panel, and seeing the rebuilt scene.

## Carry-overs

- App state in `js/app.js` and the panel in `index.html` are shared with the interaction plan. The shared files are `js/app.js` and `index.html`, and the settlement goes through the coordinator before the phase that serializes state is detailed. This plan owns `serializeWorld` and `deserializeWorld` in `js/world.js`; the interaction plan names the `settings` seam as its read side.
