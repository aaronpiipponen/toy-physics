# Save and load a scenario slot

1. Choose Ball Rain from the Preset menu, let it run for a couple of seconds, then press Pause.
   - Expected: the Ball Rain scene is held still, the button now reads Play, and the tick has stopped rising; note the tick value and the counters (60 bodies, 0 particles).

2. Type `user test ball rain` in the Scenario name field and press Save.
   - Expected: the status area reads `saved scenario "user test ball rain"`.

3. Choose Opening from the Preset menu so a different scene is showing.
   - Expected: the Opening cloth scene replaces Ball Rain, with counters showing 3 bodies and 60 particles, and the scene runs.

4. Leave `user test ball rain` in the Scenario name field and press Load.
   - Expected: the status area reads `loaded scenario "user test ball rain"`, and the Ball Rain scene returns with its circles in the positions they held when saved; the counters show 60 bodies and 0 particles again, and the tick shows the value noted in step 1.

5. Watch the returned scene without pressing anything.
   - Expected: the scene stays paused — the tick does not rise and the button still reads Play — because it was paused when saved.

6. Press Play.
   - Expected: the returned Ball Rain scene starts moving again and the tick resumes rising.
