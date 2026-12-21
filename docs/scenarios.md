# Scenarios

The scenarios panel selects a built-in preset and saves, loads, exports and imports scenarios.

## Built-in presets

The **Preset** list holds six built-in scenes: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. Every preset builds its scene from the world seed. **Opening** is selected at page load and runs from its built state. **Stress** places 2,000 falling circles.

Selecting a preset builds that scene at tick zero. **Reset** rebuilds the selected preset at tick zero at the canvas size.

## Saving and loading

To save the active scenario, type a name in **Slot name** and select **Save**. The scenario is stored in the browser's local storage under the chosen name, and **Slot** lists every saved name. A name is trimmed of surrounding spaces, and **Save** writes the trimmed name back into **Slot name**.

To load a saved scenario, select its name in **Slot** and select **Load**. Loading restores the saved particles, bodies, constraints, settings, tick and ids, together with the paused or playing state. The **Pause** button shows **Play** while the loaded scenario is paused and **Pause** while it is playing. The loaded scene uses the canvas size.

Loading leaves the **Preset** selection unchanged, so **Reset** rebuilds the selected preset.

## Exporting and importing

**Export** downloads the active scenario as a JSON file named scenario.json. The file holds the scenario's format version 1, seed, tick, next ids, dimensions, settings, particles, constraints, bodies and paused or playing state.

To import a scenario, select **Import** and choose a JSON file. A valid file replaces the active scenario, restores its paused or playing state and uses the canvas size. The **Preset** selection does not change, so **Reset** rebuilds the selected preset.

An import file that is not valid JSON, has a bad shape or carries a format version other than 1 shows an error in the panel and leaves the active scenario and its paused or playing state unchanged.
