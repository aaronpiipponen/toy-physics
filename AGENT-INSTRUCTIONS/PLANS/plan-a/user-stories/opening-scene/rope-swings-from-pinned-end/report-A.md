# Report A: opening-scene/rope-swings-from-pinned-end

## Steps and results
- Step: Opened the Physics playground at the base URL and inspected the opening scene and counter readout.
  Result: pass
  Actual: The canvas shows the opening scene playing and a readout across the top (`tick`, `bodies 3`, `particles 118`, `constraints 188`) with Pause and Reset controls. The tick counter advanced between screenshots (e.g. 582 to 796 to 1584), so the scene was running.
- Step: Located the rope and checked its top end.
  Result: pass
  Actual: A single vertical chain of purple particles sits between the two cloth patches. Its topmost particle stayed fixed at the same place near the top of the canvas across every screenshot from tick 469 to tick 3812, consistent with one held/pinned end.
- Step: Checked that the rope hangs as one joined chain below the pinned end.
  Result: pass
  Actual: The particles below the top anchor form one continuous chain hanging downward, slightly leaned to the right at the free bottom end. No particle detached and no break in the chain was seen in any screenshot.
- Step: Watched the rope over time (including after Reset and a fresh reload) for free swinging under gravity and wind.
  Result: fail
  Actual: The rope's position, including the free bottom end, appeared identical in screenshots taken at tick 469, 588, 654 (after Reset), 796, 1584 and 3812. No visible swing or sway was observed despite the tick counter advancing throughout.
- Step: Used Pause as a control check that the scene can be frozen and resumed.
  Result: pass
  Actual: Pause changed to Play and the tick counter froze at 1092 across two screenshots; Play resumed the advancing tick.

## Bugs
### Rope does not visibly swing in the opening scene
- Steps: Open the playground, observe the rope between ticks ~469 and ~3812 (also after clicking Reset and after a fresh reload), and compare the free bottom end's position across screenshots.
- Expected: The rope, held only at its top end, swings/sways freely under gravity and wind while remaining a single chain.
- Actual: The rope hangs in a fixed, slightly leaned pose; the top anchor and the free bottom end stay in the same place in every screenshot, with no visible swing.

## Improvements
- Give the opening rope a visible swing: start it displaced from vertical, add gusting (time-varying) wind, or reduce damping so the free end visibly sways while the pinned top stays fixed.

## What works well
- The rope hangs from a single fixed top particle near the top of the canvas, and that anchor does not drift while the simulation ticks advance.
- The rope stays joined as one continuous chain with a free bottom end throughout.
- The counter readout across the top updates as the scene plays, and Pause/Play correctly freeze and resume the tick.
