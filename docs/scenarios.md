# Scenarios

This page describes the preset scenes and the saving, export, import and replay of a scenario.

## Presets

The preset select holds six presets in panel order:

- Opening
- Cloth Drape
- Rope Drop
- Ball Rain
- Stack Corner
- Stress

Each preset builds from the world seed. Selecting a preset builds that preset. **Reset** rebuilds the selected preset at its starting tick.

## Saving and loading

**Save** stores the scenario under the name typed in the scenario name field. **Load** restores the named scenario with its paused or playing state. Loading does not change the selected preset. A missing name or a missing slot shows an error in the status output.

## Export and import

**Export** downloads the scenario as a JSON file. **Import** reads a JSON scenario file. A file with a bad shape, a bad version or a bad number shows an error in the status output and leaves the displayed scene in place.

## Replay

**Replay** rebuilds the run from its preset and seed. Replay applies the recorded pin and unpin events at their ticks, and the run reaches the same positions at its tick. Replay rebuilds the run at the size in place when that run was built, so a window resize after the build does not change the replayed run. After a load or an import, **Replay** shows `reset a preset before replay` in the status output.

## Counters

The counter row shows the tick, body count, particle count and constraint count of a scenario. The counters update every frame.
