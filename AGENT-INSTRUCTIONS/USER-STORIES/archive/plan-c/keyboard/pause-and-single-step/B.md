# Pause and single-step from the keyboard

1. Open the playground and let the opening scene start moving.
   - Expected: the scene is animated, the button reads Pause, and the tick counter is climbing.
2. Click once on an empty part of the canvas so the focus is on the scene rather than on a button, then press the Space key once.
   - Expected: the simulation pauses, the button now reads Play, and the tick counter stops climbing.
3. Watch the scene and the tick counter for a few seconds without pressing anything.
   - Expected: the scene stays still and the tick counter holds its value.
4. Press the Period key (".") once.
   - Expected: the tick counter advances by one and the scene moves by a single small step.
5. Wait a few seconds, then press the Period key (".") once more.
   - Expected: the scene holds still between presses, then advances by one more small step with the tick counter going up by one again.
6. Press the Space key once more.
   - Expected: the simulation resumes, the button reads Pause again, and the tick counter climbs on its own.
7. Watch for a few seconds.
   - Expected: the scene is moving continuously again without any further key presses.
