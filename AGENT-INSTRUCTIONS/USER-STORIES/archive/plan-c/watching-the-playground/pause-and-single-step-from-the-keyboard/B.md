# Pause and single-step from the keyboard

1. Open the playground, click once in the playground area (on empty space,
   so nothing is grabbed or added), and note the `tick` counter.
   Expected: `tick` is advancing on its own while the scene runs.

2. Press `P` on the keyboard.
   Expected: the simulation pauses — moving objects freeze where they are —
   and the header button now reads **Play**.

3. Wait a couple of seconds and read `tick` again several times.
   Expected: `tick` does not change while paused, and nothing in the scene
   moves.

4. Press `S` once.
   Expected: the simulation advances by a single step only: `tick` moves on
   by one from the value in step 3, and the scene is immediately still
   again afterwards.

5. Wait a couple of seconds, then press `S` once more.
   Expected: `tick` stays put until the press, then advances by one again.
   Between presses it does not drift upward on its own.

6. Press `P` again.
   Expected: the simulation resumes — objects move again, `tick` advances
   continuously, and the header button reads **Pause** again.
