# Report A: readout/watch-counters-move

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and read the Readout section at the top of the side panel.
  Result: pass
  Actual: The Readout section listed live values for tick, step, fps, bodies, particles and constraints. The first read showed tick 6, step 0.38, fps 76, bodies 3, particles 60, constraints 104.
- Step: Re-read the Readout while leaving the page untouched.
  Result: pass
  Actual: The tick counter climbed on its own across reads (6 -> 775 -> 1269 -> 1800 -> 5356). fps stayed near 60 (observed 59–76) and step was mostly 0.01–0.02. bodies 3, particles 60 and constraints 104 stayed constant.
- Step: Clicked Pause.
  Result: pass
  Actual: The button label changed to Play and the tick counter held at 1269 across two reads.
- Step: Clicked Play.
  Result: pass
  Actual: The button label changed back to Pause and the tick counter resumed climbing (1800 -> 5356).
- Step: Clicked Reset while the simulation was running.
  Result: pass
  Actual: The tick counter restarted from a low value (observed 536 shortly after Reset), while bodies 3, particles 60 and constraints 104 remained unchanged.
- Step: While paused, clicked Reset, then clicked Play.
  Result: pass
  Actual: Reset while paused set tick to 0 and it stayed at 0 while paused. Play started the tick counter climbing from 0 (observed 474).
- Step: Compared the counts with what is visible on the canvas.
  Result: pass
  Actual: The canvas showed 3 circular bodies and one cloth mesh. The Readout showed bodies 3, particles 60 and constraints 104, which stayed stable through reset, pause and resume and matched the scene's contents.

## Improvements
- The `step` value has no unit and showed 0.38 at the first read before settling on 0.01–0.02 while running; a label such as "step (s)" and a stable meaning would make the readout clearer.
- The counts are bare numbers; small units or tooltips (especially for particles and constraints) would make it easier to relate them to the cloth mesh.

## What works well
- The tick counter climbs on its own while running, holds while paused, resumes on Play and returns to 0 on Reset.
- The bodies, particles and constraints counts stayed stable and consistent with the visible 3 bodies and cloth mesh.
- The Pause/Play button label clearly reflected the current state.
