# Counters move with the simulation

1. With the page freshly loaded and the scene playing, read the tick counter twice, a few seconds apart.
   - Expected: the tick counter has climbed between the two readings, and the ticks value in the scenario stats readout matches it each time.

2. Press **Pause** and read the tick counter twice, a few seconds apart.
   - Expected: the button reads **Play** and the tick counter holds the same value at both readings; the stats ticks value holds the same value too.

3. Press **Play** and read the tick counter again after a few seconds.
   - Expected: the button reads **Pause** and the tick counter is climbing again, with the stats ticks value matching it.

4. Compare the body, particle and constraint counters with the scenario stats readout.
   - Expected: the bodies counter equals the stats bodies value, and the particles counter equals the stats particles value.

5. Choose **Ball Rain** in the **Preset** menu.
   - Expected: the tick counters restart near 0, the bodies counter jumps to 40 while particles drops to 0, and the stats readout shows the same new values.

6. Choose **Opening** in the **Preset** menu.
   - Expected: the counters return to 3 bodies and 60 particles with a non-zero constraint count, the tick counters restart near 0, and the stats readout again matches the main counters.
