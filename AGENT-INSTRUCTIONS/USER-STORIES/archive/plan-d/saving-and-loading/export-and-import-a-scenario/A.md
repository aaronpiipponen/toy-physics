# Export and import a scenario

The physics playground is open in the browser and already running. Across the top is a panel with a **Preset** menu, **Export** and **Import** controls, counters, and **Pause** and **Reset** buttons; the animated scene fills the rest of the page, with a short message area in the panel confirming panel actions.

Alongside this story is a context file, `imported-scenario.json`, holding a saved scenario with three large circles in a row, no cloth, a tick count of 42, and a paused state. Explore freely: export the current scene, then import that file and judge the result. Your goal is to confirm that exporting reports success without disturbing the scene, and that importing replaces the scene with the imported one, including its paused state, while leaving the selected preset alone.
