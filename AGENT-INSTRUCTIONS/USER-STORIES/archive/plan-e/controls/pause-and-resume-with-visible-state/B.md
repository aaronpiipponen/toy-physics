# Pause and resume with a visible state

1. Open the playground and let the opening scene start moving.
   - Expected: the button reads "Pause" and looks unpressed, like an ordinary control.
2. Click the Pause button once.
   - Expected: the button now reads "Play" and its pressed appearance is visibly different from before, shown on the button itself rather than somewhere else on the page.
3. Watch the tick counter and the scene for a few seconds.
   - Expected: the tick counter holds still and the scene stops moving, agreeing with the pressed button.
4. Hover over the pressed button.
   - Expected: the button keeps its pressed appearance while hovered instead of blending back into looking like an ordinary unpressed control.
5. Click the button again to resume.
   - Expected: the button reads "Pause" again and returns to its unpressed appearance.
6. Watch for a few seconds.
   - Expected: the tick counter climbs again and the scene resumes moving, agreeing with the unpressed button.
7. Pause once more, then click Reset.
   - Expected: the scene rebuilds to the opening arrangement while the simulation stays stopped, and the button still reads "Play" with its pressed appearance until it is clicked again.
