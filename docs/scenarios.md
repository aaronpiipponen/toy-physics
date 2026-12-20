# Scenarios and replay

This page describes the built-in presets, saving, export and import, replay and the counter readout.

## Built-in presets

The **Preset** selector lists six built-in presets in this order: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. **Opening** is selected when the page loads. Selecting a preset builds its scene at tick zero, and **Reset** rebuilds the selected preset at tick zero with the same positions.

**Opening** uses fixed placements, and the other five presets place their content from the world seed. **Cloth drape** is a cloth patch pinned at its two top corners that sags and drapes under gravity. **Rope drop** is an 18-particle chain pinned at both ends that sags into a curve under gravity. **Stack corner** is eight circles resting in a column in the lower-left corner while the tick runs. **Stress** is 2,000 circles spread across the scene that drift and bounce between the side walls while the tick runs. **Ball rain** falls under gravity.

## Saving, exporting and importing

Type a name in **Slot name** and select **Save** to store the active scenario in the browser's local storage under the trimmed slot name. **Save** trims surrounding whitespace from the slot name and reports `Enter a slot name.` when the trimmed name is empty.

**Saved slots** lists the stored slot names. While no slots exist, **Saved slots** shows `No saved slots` and the select and **Load** are disabled. Select a slot and select **Load** to rebuild the scenario stored in it.

**Export** downloads `scenario.json` with the active scenario and shows `Exported scenario.json.`. **Import** opens a JSON scenario file and rebuilds the scenario it holds. Data whose shape, version or preset name is not valid shows an alert message without replacing the active scenario.

A saved scenario carries its preset name and the paused or playing state. **Load** and **Import** restore the paused or playing state and set the **Preset** selector and selected preset to the scenario's stored preset. **Reset** after a load or import rebuilds that preset.

## Replay

**Replay** rebuilds the current run at tick zero from its seed and the preset the run started from, then reapplies the recorded input events at their ticks. **Replay** uses the current paused or playing state.

After a **Load** or **Import**, the active scenario has no preset it started from, so **Replay** shows the alert `Reset the scenario before replaying.` and leaves the scene as it is. Select **Reset** to rebuild the selected preset, then select **Replay** to replay that rebuilt run.

## Readout

The readout shows the elapsed **tick**, the mean step time in milliseconds, the frame rate, and the **bodies**, **particles** and **constraints** counts for the active scenario. The values update as the scene runs.
