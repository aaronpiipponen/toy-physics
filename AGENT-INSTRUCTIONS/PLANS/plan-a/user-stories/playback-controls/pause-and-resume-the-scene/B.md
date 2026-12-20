# Pause and resume the scene

1. Open the physics playground page in a desktop-sized browser window, let the scene run for a second or two, then click Pause.
   - Expected: The button's label changes from Pause to Play and the button is marked pressed in the accessibility snapshot. The tick counter freezes at the number it was showing, and the cloth, rope, loop and circles on the scene stop moving.
2. Wait two seconds.
   - Expected: tick is still the same number and the scene is unchanged: the falling circles stay where they were, in the air or on the floor, and the hanging objects do not move.
3. Click the button now labelled Play.
   - Expected: The button's label returns to Pause and it is no longer marked pressed. The tick counter resumes climbing from the number where it stopped, and the scene continues moving from the same positions instead of starting over.
4. Click Pause, then Play, once more.
   - Expected: The same freeze and resume happens again, with no reset of the counters or of the scene.
