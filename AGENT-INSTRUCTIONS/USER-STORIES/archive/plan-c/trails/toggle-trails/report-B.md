# Report B: trails/toggle-trails

## Steps and results
- Step: 1. Open the playground and let the opening scene start moving.
  Result: pass
  Actual: The page loaded at http://127.0.0.1:8912/ with the tick counter advancing (tick 395, then 1035, and continuing to rise in later screenshots). The opening cloth and bodies were drawn with no paths behind them.
- Step: 2. Click the Trails button in the Toggles group to turn trails on.
  Result: fail
  Actual: Clicking Trails (e11) had no visible effect: the button looks identical before and after the click, and no trails appeared afterwards (see steps 3-4). There is no visible on/off state on the button to confirm the toggle took effect.
- Step: 3. Watch the moving bodies and particles for a few seconds.
  Result: fail
  Actual: No short paths appeared behind any moving body or particle in any screenshot taken after turning trails on. This held for the opening scene, for a freshly Reset scene (tick 513 onward), and for newly spawned falling bodies (e.g. bodies 4-6 landing at the floor). Paused captures taken just after a spawned body started falling (ticks 4376 and 4381) also showed the body with nothing drawn behind it.
- Step: 4. Keep watching as bodies fall and settle.
  Result: fail
  Actual: Bodies fell and settled at the floor with no paths attached to their recent movement at any point observed. The scene stayed readable, but only because no trails were ever drawn.
- Step: 5. Click the Trails button again to turn trails off.
  Result: pass
  Actual: Clicking Trails again left the scene unchanged visually — as in step 2, the button shows no state change. No paths were present before or after the click.
- Step: 6. Watch the scene for a few more seconds.
  Result: pass
  Actual: The paths are absent (none were ever observed), the bodies and cloth remain in view, and the simulation keeps running: the tick counter advanced from 5024 to 6338 across the final screenshots with bodies 7, particles 60, constraints 104 unchanged.

## Bugs
### Turning trails on draws no trails
- Steps: Open the playground, click Trails in the Toggles group, then watch bodies fall (opening scene, after Reset, and with bodies spawned mid-air via Add body). Also paused the simulation shortly after a spawned body started falling to freeze the moment.
- Expected: Short paths appear behind moving bodies and particles, tracing their recent movement, and stay attached while bodies fall and settle.
- Actual: No trail paths were visible in any screenshot after enabling trails — not during falls, not in paused mid-fall captures (ticks 4376, 4381), and not as bodies settled. Trails appear to have no visible effect whether on or off.

## Improvements
- Show the Trails toggle state on the button itself (e.g. a pressed/highlighted style): in screenshots the button looks identical in both states, so its on/off state cannot be confirmed without judging the canvas.
- If trails are implemented but very short or faint, make them longer/more visible: even in captures frozen shortly after a body began falling, nothing was discernible behind it.

## What works well
- The playground loads and the simulation runs continuously; the tick counter advances steadily in every screenshot.
- With trails off (initial state and after toggling off), the opening scene is drawn cleanly with no paths behind the cloth or bodies, and the scene remains readable throughout.
- Toggling Trails on or off never disrupted the simulation — bodies, cloth, counters, Pause/Play and Reset all kept working.
