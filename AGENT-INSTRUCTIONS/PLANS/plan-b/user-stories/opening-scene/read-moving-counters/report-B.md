# Report B: opening-scene/read-moving-counters

## Steps and results
- Step 1: Opened the playground page at http://127.0.0.1:8911/ and read the readout above the canvas.
  Result: pass
  Actual: Readout showed `tick 465 bodies 3 particles 60 constraints 104`. All four labels are present with readable numbers; bodies, particles and constraints are all > 0 and bodies is 3.
- Step 2: Watched the tick number across successive screenshots over several seconds without touching anything.
  Result: pass
  Actual: Tick advanced 465 -> 1005 while running. Bodies stayed constant at 3, particles at 60 and constraints at 104, all readable.
- Step 3: Watched the canvas and tick number together over several seconds.
  Result: fail
  Actual: The tick number advanced steadily and the circles visibly changed position (at Reset frames tick 10 -> 22 the three circles descend), but the cloth patch did not move at all: it is the same perfectly rectangular 10x6 grid at identical node positions (x 120-376, y 110-256) in screenshots at ticks 10, 12, 22, 465, 780, 792, 1005 and 1909. The story expects the cloth patch to move/animates.
- Step 4: Clicked Pause and compared screenshots several seconds apart.
  Result: pass
  Actual: Button label changed to Play. Tick stayed frozen at 1441 across repeated screenshots and the circles held in place on the canvas.
- Step 5: Clicked Play and waited a few seconds.
  Result: pass
  Actual: Button label returned to Pause. Tick resumed from 1441 to 1909, continuing increasing rather than restarting. (The cloth still did not visibly move; already recorded under step 3.)
- Step 6: Noted bodies 3, particles 60, constraints 104, then clicked Reset.
  Result: pass
  Actual: Tick dropped to 12 (another Reset run showed tick 10) and began increasing again. The scene returned to its opening arrangement: the three circles were back in the upper part of the canvas at roughly (320, 97), (200, 137) and (418, 178) and falling. Readout still showed bodies 3, particles 60, constraints 104, matching the noted values.
- Step 7: Watched the scene for several seconds after Reset.
  Result: fail
  Actual: Tick kept increasing (10 -> 22 -> 780 -> 792), bodies/particles/constraints stayed at 3/60/104, and the circles fell and settled at the bottom of the canvas. However the cloth patch remained a rigid, motionless grid the whole time and never animated, contrary to the story's expectation.

## Bugs
### Cloth patch does not move or animate in the opening scene
- Steps: Open the page, click Reset, and take screenshots at successive ticks (10, 12, 22, then later 780, 792, 1005, 1909).
- Expected: The cloth patch visibly moves/animates on the canvas (steps 3 and 7).
- Actual: The cloth patch is a perfectly rectangular 10x6 grid at identical coordinates in every frame, including immediately after Reset. Falling circles pass straight through its region (e.g., the circle at about (200, 146) at tick 22 overlaps the grid) without deforming or disturbing it.

## Improvements
- The readout is not exposed as page text (the text tool reports no page body text); putting the labels and numbers in accessible DOM text would let users select/copy values and screen readers announce them.
- The Pause/Play button shifts position slightly when its label changes width (Pause 78px vs Play 69px), which jitters the button row.

## What works well
- Readout labels (`tick`, `bodies`, `particles`, `constraints`) are clear with readable values; bodies stays at 3 and particles/constraints stay at 60/104 throughout.
- Tick advances steadily and monotonically during play.
- Pause freezes both the tick counter and the circles, flips the button to Play, and Play resumes from the exact paused tick.
- Reset returns the scene to its opening arrangement (circles in the upper canvas, falling) and restarts the tick count from near zero while keeping the opening counts.
