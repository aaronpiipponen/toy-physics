# Scenarios and replay

This page describes the built-in presets, saving and loading, export and import, replay and the counter readout.

## Built-in presets

The **Preset** selector lists six built-in presets in this order: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. **Opening** is selected when the page loads. Selecting a preset builds its scene at tick zero, and **Reset** rebuilds the selected preset at tick zero with the same positions.

When reduced motion is enabled in the browser or operating system, the page starts paused and the **Pause** button shows **Play** in its pressed state. Otherwise the **Opening** scene animates at page load.

**Opening** uses fixed positions for two cloth patches and three falling circles, and it places a soft-body loop and a rope from the world seed. The other presets place their content from the world seed.

- **Cloth drape** is a cloth patch of 12 columns and eight rows with only its two top corners pinned, and it drapes under gravity.
- **Rope drop** is a chain of 18 particles pinned at both ends, and it sags under gravity.
- **Ball rain** is 24 circles of varied size that fall under gravity.
- **Stack corner** is a stack of eight circles resting in the lower-left corner.
- **Stress** is 2,000 circles with gravity off that drift and bounce between the side walls.

## Save, load, export and import

Type a name in **Slot name** and select **Save** to store the active scenario in browser local storage under the trimmed slot name. When the trimmed name is empty, **Save** shows `Enter a slot name.`

**Saved slots** lists the stored slot names in sorted order. While no slots exist, the **Saved slots** selector shows `No saved slots` and is disabled, and **Load** is disabled. Select a slot and select **Load** to rebuild the scenario stored in it.

**Export** downloads `scenario.json` with the active scenario and shows `Exported scenario.json.`

**Import** opens a JSON scenario file and rebuilds the scenario it holds. A file with an invalid shape, version or preset shows an alert message and leaves the active scenario in place.

A saved scenario carries its preset name and the paused or playing state. **Load** and **Import** restore the paused or playing state and set the **Preset** selector to the scenario's stored preset. **Reset** after a **Load** or **Import** rebuilds that preset.

## Replay

**Replay** rebuilds the run at tick zero from its seed and the preset it started from, applies the recorded input events at their ticks, and does not change the paused or playing state.

After a **Load** or **Import**, **Replay** shows `Reset the scenario before replaying.` and leaves the scene as it is. Select **Reset** to rebuild the selected preset, then select **Replay** to replay the rebuilt run.

## Readout

The **Readout** shows the **tick** count, the mean **step** time in milliseconds, the **fps** frame rate, and the **bodies**, **particles** and **constraints** counts for the active scene. The values update as the page runs.

**Stats** in the **Toggles** section shows or hides the **Readout**.
