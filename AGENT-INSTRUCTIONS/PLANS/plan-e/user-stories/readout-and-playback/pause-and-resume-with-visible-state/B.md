# Pause and resume with a visible state

1. While the scene is playing, look at the button labelled Pause under Playback.
   - Expected: it reads "Pause", the tick counter is advancing, and the button does not carry the highlighted pressed appearance.

2. Click the Pause button.
   - Expected: the button's label changes to "Play" and the button now shows a visibly different, highlighted pressed appearance that is clear at a glance.

3. Watch the tick counter and the scene for a few seconds.
   - Expected: the tick value stops increasing and the scene stops moving while paused.

4. Click the button again, now labelled Play.
   - Expected: the label returns to "Pause", the highlighted pressed appearance clears, the tick counter starts increasing again, and the scene resumes moving.
