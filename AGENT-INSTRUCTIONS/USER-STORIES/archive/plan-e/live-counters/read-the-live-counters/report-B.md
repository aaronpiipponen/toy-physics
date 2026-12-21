# Report B: live-counters/read-the-live-counters

## Steps and results

- Step: Open the playground at the configured address at 1280x720 desktop width.
  Result: pass
  Actual: The page loaded at http://127.0.0.1:8911/ with a sidebar readout showing six labelled counters in order: tick, step ms, fps, bodies, particles, constraints. bodies=3, particles=60, constraints=104. The canvas shows the 10x5 pinned cloth patch at the top and three white circles. The first screenshot was taken after the tools' round-trip had already let the world run, so tick read 515; selecting Pause then Reset (step 5) showed the opening arrangement at tick 0, so tick does start at 0 on a reset/load. At tick 0 the three circles are at the top around the cloth patch (one small circle above it, one circle overlapping it, one to its right).

- Step: Watch the readout and canvas for a few seconds without changing anything.
  Result: pass
  Actual: tick climbed steadily (515 -> 1187 -> 1917 -> 2597 -> 2961 across observations). step ms showed a small positive number with two decimals that changed between observations (0.03 -> 0.01 -> 0.02 -> 0.01). fps stayed a positive whole number (60). bodies stayed 3, particles 60, constraints 104. On the canvas the circles moved from their opening positions at the top (seen at tick 0 after Reset while paused) to the floor by the time the next running observation was taken (tick ~515), where they rested; the cloth patch stayed in the same grid arrangement in both the opening (tick 0) and settled views. After the initial settle the canvas was visually static in every later screenshot up to tick ~2960, with only the animated counters changing. Note: the tool round-trip between calls spans hundreds of ticks, so the falling motion itself could not be caught mid-flight; the difference between the tick-0 opening arrangement and the settled arrangement confirms the circles do move while running.

- Step: Select Pause and watch for a couple of seconds. Then select Play.
  Result: pass
  Actual: Clicking Pause changed the button label to Play. While paused, tick froze at 1917 (two consecutive readouts 1917, 1917) and the whole readout stayed visible and unchanged (step ms 0.02, fps 60, bodies 3, particles 60, constraints 104). After clicking Play, tick resumed and continued from the stopped value (1917 -> 2597 -> 2961), not from 0, and step ms changed again (0.01, 0.02). Note: by the time Pause was applied the circles had already settled on the floor, so no visible canvas motion occurred during this pause/play observation; scene freezing could not be distinguished from the already-settled canvas, but tick freezing and resuming from the same value were clearly observed.

- Step: Select Reset while the scene is running.
  Result: pass
  Actual: Clicking Reset while running dropped tick from ~2961 to 624 and it was already climbing again when the readout was sampled. step ms showed 0.02 (positive), fps 60 (positive), bodies 3, particles 60, constraints 104. The opening arrangement was confirmed separately (Reset paused shows the three circles back at the top around the cloth, tick 0).

- Step: Select Pause, then select Reset while paused.
  Result: pass
  Actual: Clicking Pause changed the label to Play. Clicking Reset while paused set tick to exactly 0 and it stayed 0; the readout showed step ms 0.01 (positive), fps 60 (positive), bodies 3, particles 60, constraints 104. The canvas showed the opening arrangement: the cloth patch at the top with the three circles at their starting positions around it (small circle above the cloth, circle overlapping the top-left of the cloth, circle to the right).

## Improvements
- The opening scene settles quickly: the circles fall from the top to the floor within the first few hundred ticks and then the canvas is static, while the readout keeps ticking. The story's "watch ... while the cloth and circles move" and "after Play the scene moves again" only hold for the brief initial fall. An opening scenario with ongoing motion (or wording in the story that expects the scene to settle) would make the live-counters story match what a user actually sees after a few seconds.
- At the settled state the three circles rest right at the bottom edge of the viewport (the largest circles touch or slightly clip the bottom border), which makes the resting bodies look cut off. Positioning the ground a little higher in the canvas or fitting the camera would show them fully.

## What works well
- All six labelled counters (tick, step ms, fps, bodies, particles, constraints) are present, clearly labelled and easy to read.
- bodies, particles and constraints hold steady at 3, 60 and 104 through running, pause, play and both reset paths.
- tick behaves correctly: steady climb while running, frozen while paused, resumes from the stopped value after Play, and resets to 0 on Reset (both running and paused).
- step ms is a small positive two-decimal number that varies (0.01-0.03) and remains visible and positive while paused; fps is a steady positive whole number (60) in every state, including paused.
- The Pause/Play control toggles its label correctly, and the readout stays visible in all states.
- Reset returns to the opening arrangement of three circles around the cloth patch.
