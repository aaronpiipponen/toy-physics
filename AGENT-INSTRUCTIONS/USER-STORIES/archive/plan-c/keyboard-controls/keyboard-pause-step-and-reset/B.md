# B: Pause, single-step and reset from the keyboard

1. Open the playground at the address given for this run in a desktop browser window without clicking any text field. Look at the Readout and the scene.
   Expected: the tick counter is climbing and the cloth and bodies are moving. The Pause button reads Pause. The Readout shows 3 bodies, 60 particles and 104 constraints.

2. Press the Space bar.
   Expected: the Pause button's label changes to Play. The tick stops at a fixed number and the scene freezes.

3. Press the period key (`.`) once, then wait a moment without pressing anything.
   Expected: the tick increases by exactly 1 from the number it showed while paused. The cloth and bodies nudge forward by one tiny step, then hold still. The simulation stays paused: the button still reads Play and the tick does not move on its own.

4. Press the period key three more times, waiting a moment between each press.
   Expected: each press increases the tick by exactly 1, so the tick is now 4 above where it was first paused. The scene nudges one small step per press and never advances between presses.

5. Press Space again.
   Expected: the button label returns to Pause. The tick starts climbing again from its current number and the scene animates normally.

6. Press Space to pause again, then press the R key.
   Expected: the scene is rebuilt to the opening arrangement, with the cloth back in the upper left and the three bodies back at their starting upper-left positions. The tick shows 0 and stays there because the simulation is still paused (the button reads Play). The Readout shows 3 bodies, 60 particles and 104 constraints.

7. Press the period key once.
   Expected: the tick shows 1 and the opening scene moves one small step.

8. Press Space to resume, and wait a second. Then press the R key while the simulation is running.
   Expected: the tick drops back near zero and starts climbing again. The Readout shows 3 bodies, 60 particles and 104 constraints, and the scene is back at the opening arrangement.
