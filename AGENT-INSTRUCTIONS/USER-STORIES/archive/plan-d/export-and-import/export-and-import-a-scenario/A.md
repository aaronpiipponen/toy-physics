# Export and import a scenario

The Scenarios group has an **Export** button that downloads the active scenario as a JSON file named `scenario.json`, and an **Import** button that opens a file picker so you can load a scenario JSON file into the page. A valid import replaces the active scenario, restores its particles, bodies, constraints, settings, tick and paused or playing state, and uses the current canvas size. Like loading a slot, importing does not change the **Preset** selection, so **Reset** afterwards rebuilds the preset shown in the Preset list rather than the imported scene.

This story uses two context files saved beside it: `saved-scene-paused.json` (a small hanging cloth with one circle, paused at tick 40) and `saved-scene-playing.json` (a similar small cloth with one circle, playing at tick 60). Choose them through the **Import** control when the steps ask for them.
