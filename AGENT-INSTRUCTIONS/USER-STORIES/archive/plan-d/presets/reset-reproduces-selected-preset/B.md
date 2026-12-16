# Reset reproduces the selected preset

1. Choose Ball Rain from the Preset menu, then press Pause so the scene holds still.
   - Expected: the Ball Rain scene is shown with circles spread across the upper part of the playground; the counters show 60 bodies and 0 particles, and the tick stops rising while paused.

2. Note the starting arrangement of the circles and the tick value, then press Play and let the scene run for a few seconds so the circles fall.
   - Expected: the circles visibly move down and bounce, and the tick rises well above the noted value.

3. Press Pause to hold the scene still, then press Reset.
   - Expected: the Ball Rain scene is rebuilt in its starting arrangement, with the circles back up in their starting places; the counters again show 60 bodies and 0 particles, and the tick is back near the starting value rather than the value reached in step 3.

4. Press Play and let the rebuilt scene run briefly, then press Pause and press Reset once more.
   - Expected: the same Ball Rain starting arrangement is rebuilt again, with 60 bodies, 0 particles and the tick back near its starting value; at no point does the Opening cloth scene appear.
