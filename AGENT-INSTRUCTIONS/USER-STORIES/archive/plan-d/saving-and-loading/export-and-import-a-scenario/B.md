# Export and import a scenario

1. Choose **Ball Rain** in the **Preset** menu and let it run briefly.
   - Expected: circles are falling, the counters show 40 bodies, and the tick counter is climbing.

2. Press **Export**.
   - Expected: a message confirms the scenario was exported, a download of the scenario is offered to the browser, and the running scene continues undisturbed.

3. Upload the accompanying `imported-scenario.json` file with the **Import** control.
   - Expected: a message confirms the scenario was imported.

4. Look at the scene and the counters.
   - Expected: only three large circles in a row remain — no cloth and no rain of circles. The counters show 3 bodies, 0 particles, and a tick of 42 (the scenario stats readout shows the same values).

5. Check the **Preset** menu and watch for a few seconds.
   - Expected: the **Preset** menu still shows **Ball Rain**, the button reads **Play**, and the tick counter stays at 42 — the imported paused state was restored and the selection was left alone.

6. Press **Play**.
   - Expected: the three circles resume moving from the imported state and the tick counter advances past 42.
