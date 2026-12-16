# Scenarios, saving and replay

Built-in presets, named local saves, JSON transfer and deterministic replay live beside the world.

## Presets and reset

`js/scenarios.js` defines the seeded presets in `PRESETS`:

- **Opening scene** (`opening`): two pinned cloth patches, a soft-body loop, a pinned rope and three
  falling circles. It is the default selected at page load.
- **Cloth drape**: two hanging cloth patches and a falling circle.
- **Rope drop**: three hanging ropes, one free rope and a falling circle.
- **Ball rain**: sixty seeded circles of varied materials.
- **Stack corner**: a seeded corner pyramid of ten square rigid bodies and a falling circle.
- **Stress**: 2,000 seeded material circles placed through `makeFallingCircle` in a jittered grid
  with gravity disabled so the field stays settled and interactive.

Each preset builds from `world.rng`, which is seeded by the world seed, and uses the fixed logical
scene size `PRESET_WIDTH` by `PRESET_HEIGHT`. `createWorld(seed, width, height, preset)` builds the
named preset (opening by default). Reset rebuilds the selected preset with the world seed at tick
zero, reproducing its initial positions exactly. Loading a save or importing a file does not change
the selected preset, so Reset after a load rebuilds the selected preset.

## Saving and transfer

`serializeWorld(world)` in `js/world.js` returns a JSON-safe snapshot with
`version` (`SERIALIZATION_VERSION`, currently 1), `seed`, `tick`, `nextId`, `width`, `height`,
`paused`, `settings`, `particles`, `constraints` (referencing endpoint particle ids with `rest` and
`stretchLimit`), and `bodies` with shape, transform, velocity, material and sleeping state. It never
includes `world.grab` or `world.recordedEvents`. `deserializeWorld(data)` validates the shape and
version, throws a loud `invalid scenario` error on bad data, rebuilds mass and inertia, and returns
a world whose `grab` is null and `recordedEvents` is empty.

`js/persistence.js` stores named slots in `localStorage` under `STORAGE_KEY`
(`toy-physics.saves.v1`). `saveNamedScenario(storage, name, world)` writes a slot under the chosen
name; `loadNamedScenario(storage, name)` rebuilds the saved world including its paused or playing
state. `exportScenarioJson(world)` produces download text and `importScenarioJson(text)` parses and
rebuilds it, throwing a loud error on bad JSON, shape or version. The panel reports the result in
the `scenario-status` region and announces errors as alerts.

## Replay

A replay record is `{ seed, preset, events }`. `createReplayRecord(world, preset)` copies the seed,
preset id and recorded input events. `replayWorld(record, targetTick, width, height)` in
`js/replay.js` rebuilds the seeded preset and advances to the target tick, applying each recorded
event through `applyEvent` before the step of its tick. This reproduces identical positions at the
checked tick on every run. A run that began by loading a slot or importing a file has no replay
record until the next Reset. The Replay button replays the recorded events of the current reset run
back to its current tick.

## See also

- [Simulation](/docs/simulation.md)
- [Rigid bodies](/docs/rigid-bodies.md)
- [Interaction](/docs/interaction.md)
- [Requirements](/docs/requirements.md)
