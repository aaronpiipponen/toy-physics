# Scenarios

The scenarios panel selects a built-in preset, saves, loads, exports, imports and replays scenarios.

## Built-in presets

The **Preset** list holds six built-in scenes: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. Each preset builds the same scene on every run. **Opening** is selected at page load and runs from its built state. It holds two cloth patches hanging side by side with the right patch lower, three falling circles, a soft body and a rope. **Cloth drape** hangs from its two top corners and drapes as the simulation runs. **Stack corner** builds a resting five-by-five stack of 25 circles in the lower-left corner. Settled bodies rest on the floor line, 24 pixels above the bottom of the canvas. **Stress** places 2,000 falling circles.

Selecting a preset builds that scene at tick zero. **Reset** rebuilds the preset shown in the **Preset** list at tick zero at the canvas width and the height above the floor line.

## Saving and loading

To save the active scenario, type a name in **Slot name** and select **Save**. The scenario is stored in the browser's local storage under the chosen name, and **Slot** lists every saved name. A name is trimmed of surrounding spaces, and **Save** writes the trimmed name back into **Slot name**.

To load a saved scenario, select its name in **Slot** and select **Load**. Loading restores the saved particles, bodies, constraints, settings, tick and ids, together with the paused or playing state and the preset name. The **Pause** button shows **Play** while the loaded scenario is paused and **Pause** while it is playing. The loaded scene uses the canvas width and the height above the floor line.

Loading selects the loaded scenario's preset in the **Preset** list, so **Reset** rebuilds that preset.

## Exporting and importing

**Export** downloads the active scenario as a JSON file named scenario.json. The file holds the scenario's format version 2, seed, tick, next id, dimensions, settings, particles, constraints, bodies, paused or playing state and preset name.

To import a scenario, select **Import** and choose a JSON file. A valid file replaces the active scenario, restores its paused or playing state, selects its preset in the **Preset** list and uses the canvas width and the height above the floor line. **Reset** rebuilds that preset.

An import file that is not valid JSON, has a bad shape or carries a format version other than 2 shows an error in the panel and does not change the active scenario or its paused or playing state.

## Replay

**Replay** rebuilds the active scenario from its seed and preset at the canvas width and the height above the floor line, reapplies the recorded events at their ticks up to the scenario's tick, and leaves the same positions, tick, body, particle and constraint counts. The paused or playing state does not change. A paused scenario does not start running, and a playing scenario continues to run.

A scenario opened by **Load** or **Import** has no preset base. **Replay** on that scenario shows an error in the panel asking for **Reset** first and leaves the active scenario unchanged. **Reset** rebuilds the preset shown in the **Preset** list, and **Replay** works on the rebuilt scenario.

## Readout

The readout shows the active scenario's elapsed ticks, body count, particle count and constraint count. The values update as the scenario steps and when **Reset**, a preset selection, **Load**, **Import** or **Replay** changes the active scenario.
