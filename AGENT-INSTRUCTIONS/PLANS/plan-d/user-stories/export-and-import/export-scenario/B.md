# Export the current scenario as a file - steps

1. Open the physics playground page. Choose **Cloth drape** and let the animation run until the tick is clearly above zero (for example above 30). Press **Pause** (the button reads **Play**) and note the tick value. Press **Export**.
   - Expected: the browser downloads a file named `scenario.json`; the scenario notice stays empty; the scene remains paused at the same tick with the same counters.

2. If your browser lets you open the downloaded file, open it.
   - Expected: it is readable JSON text describing the scenario, with its format version, seed, elapsed tick matching the readout, settings, particles, constraints, bodies and a paused state; it contains no canvas size and no recorded input events.

3. Press **Play** (the button reads **Pause**) and let the tick advance. Press **Export** again.
   - Expected: a second `scenario.json` download occurs; if opened, it is readable JSON describing the current tick and a playing state; no error appears in the scenario notice.

4. Choose **Rope drop**, let the tick advance, and press **Export**.
   - Expected: a `scenario.json` download occurs for the rope scenario; the scene keeps running and the scenario notice stays empty.
