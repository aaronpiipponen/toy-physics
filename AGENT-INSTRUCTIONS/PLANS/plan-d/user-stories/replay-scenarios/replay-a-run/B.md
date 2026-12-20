# Replay a running scenario - steps

1. Open the physics playground page. Let the opening scene run until the tick is clearly above zero (for example above 100). Press **Pause** (the button reads **Play**). Note the tick value and the scene. Press **Replay**.
   - Expected: no error appears in the scenario notice. The scene looks the same as before and the tick stays at the noted value instead of returning to zero. The button still reads **Play**.

2. Press **Play** (the button reads **Pause**) and wait for the tick to advance well past the value in step 1. Press **Replay** while the scene is playing.
   - Expected: no error notice. The scene remains animating and the tick keeps advancing (Replay does not pause the scene or reset the tick). The button still reads **Pause**.

3. Choose **Cloth drape**, let it run until the tick is above zero, press **Pause**, note the tick value and the draped shape, then press **Replay**.
   - Expected: no error notice. The draped cloth stays at the same shape and the tick stays at the noted value. The button still reads **Play**.
