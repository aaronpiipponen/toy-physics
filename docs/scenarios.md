# Scenarios and replay

The page builds seeded physics scenes, saves and transfers them as scenarios, replays recorded input and shows scenario counts.

## Presets

The **Preset** list chooses the scene the page builds. **Opening** is selected at page load and builds a cloth patch with a pinned top row and three falling circles. **Cloth drape** builds a 12 by 8 cloth patch. **Rope drop** builds a chain of 14 particles. **Ball rain** builds 24 seeded circles. **Stack corner** builds 12 circles in the bottom-left corner. **Stress** builds 2,000 seeded circles.

Choosing a preset builds it at tick zero. **Reset** rebuilds the selected preset at tick zero as well.

## Save slots

The **Slot** field holds the name of a saved scenario. **Save** stores the current scenario in the browser under the trimmed slot name. Saving under the same name overwrites that slot. An empty trimmed name shows an error in the scenario notice.

**Load** rebuilds the saved scenario for the trimmed slot name at the current canvas size and restores its paused or playing state on the **Pause** or **Play** button. A missing slot shows an error in the scenario notice.

**Load** leaves the **Preset** selection alone. **Reset** after a load rebuilds the selected preset rather than the loaded scenario.

## Export and import

**Export** downloads the current scenario as a JSON file named `scenario.json`. The file carries the format version, seed, elapsed ticks, next id, settings, particles, constraints with their endpoints and rest lengths, bodies and the paused or playing state. It carries no canvas size and no recorded input events.

**Import** reads a JSON scenario file and rebuilds it at the current canvas size with its paused or playing state. It leaves the **Preset** selection alone and clears recorded input events. Malformed JSON, an unknown version or a bad shape shows an error in the scenario notice and leaves the current scene as it is.

## Replay

**Replay** rebuilds the current preset from the saved seed and applies the recorded input events at their ticks up to the current tick. The paused or playing state does not change. The scene and its counts then match the current scenario at that tick.

A loaded or imported scenario has no preset behind it. In that state **Replay** shows the notice that a reset is needed first and leaves the scene as it is. **Reset** or choosing a preset builds a preset, and **Replay** then runs on the selected preset.

## Stats readout

The readout shows four counters labelled **tick**, **bodies**, **particles** and **constraints** for the current scenario. The counters update after **Reset**, **Load**, **Import**, **Replay** and each simulation tick.
