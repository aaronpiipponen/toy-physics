# Scenarios and replay

This page describes the built-in presets, saving, export and import, replay and the counter readout.

## Built-in presets

The **Preset** selector lists six built-in presets in this order: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. **Opening** is selected when the page loads. Selecting a preset builds its seeded scene at tick zero, and **Reset** rebuilds the selected preset at tick zero with the same positions.

Each preset builds its scene from the world seed. A preset animates from its built state.

## Saving, exporting and importing

Type a name in **Slot name** and select **Save** to store the active scenario in the browser's local storage under that name. **Save** reports `Enter a slot name.` when the name is empty.

**Saved slots** lists the stored slot names. Select a slot and select **Load** to rebuild the scenario stored in it.

**Export** writes the active scenario to a JSON file download. **Import** opens a JSON scenario file and rebuilds the scenario it holds. Data with a bad shape or version shows an alert message in the **Scenarios** group without replacing the active scenario.

A saved scenario carries the paused or playing state, and **Load** restores that state. **Load** and **Import** do not change the selected preset.

## Replay

**Replay** rebuilds the current run at tick zero from its seed and the preset the run started from, then reapplies the recorded input events at their ticks. **Replay** uses the current paused or playing state.

After a **Load** or **Import**, the active scenario has no preset it started from, so **Replay** shows the alert `Reset the scenario before replaying.` and leaves the scene as it is. Select **Reset** to rebuild the selected preset, then select **Replay** to replay that rebuilt run.

## Readout

The readout shows the elapsed **tick**, **bodies**, **particles** and **constraints** counts for the active scenario. The values update as the scene runs.
