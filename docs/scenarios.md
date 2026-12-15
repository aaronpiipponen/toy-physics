# Presets, saving, import and export, and replay

Scenarios live in `js/scenarios.js` (presets), `js/world.js` (`serializeWorld` and `deserializeWorld`) and `js/events.js` (replay).

## Presets

The Scenarios group in `index.html` has a preset select with five seeded built-in presets — Opening, Cloth drape, Rope drop, Ball rain and Stack corner — plus a Stress preset of 2,000 seeded circles built through `makeFallingCircle`. Each preset uses only the world seed, so two builds of a preset are identical. The Opening preset is selected at page load and runs on page load. Reset rebuilds the selected preset and reproduces its tick zero exactly.

## Saving and loading

`serializeWorld(world)` writes plain JSON with the format version, seed, tick, `nextId`, settings, world size, preset, the paused or playing state, every particle, every constraint with its endpoint ids and rest length, and every body. A save never carries `world.grab` or `world.recordedEvents`, and a load clears both while restoring the paused or playing state. Named save slots in `localStorage` store scenarios under names typed in the Save name field; the Saved slot select lists them and Load rebuilds the chosen slot. Loading does not change the selected preset, so Reset after a load rebuilds the selected preset.

## Export and import

Export writes the active scenario to a JSON download. Export replay writes the replay record instead. Import reads a JSON scenario file; data with a bad shape or version reports a loud error in the status line and is not loaded.

## Replay

A replay record is `{ seed, preset, events }`. Replay rebuilds the seed and preset and applies each recorded event through `applyEvent` before the step of its tick, giving identical positions at a tick on every run from the same seed and events. The recorded pointer events are grab, move, release, add-body, add-cloth and erase, alongside pin and unpin. A run that began at a load or import has no replay record until the next Reset. The readout shows per-scenario body and particle counts and elapsed ticks.
