# B: Watch the counters move

1. Open the playground at the address given for this run in a desktop browser window.
   Expected: the page shows a dark canvas with the cloth patch and circles on the right and a control panel on the left. The top section of the panel is headed Readout and lists six counters by name: tick, step, fps, bodies, particles and constraints. Each counter shows a number beside its name.

2. Watch the Readout without clicking anything for a few seconds.
   Expected: the tick value keeps climbing by itself, changing several times a second. The bodies, particles and constraints values show positive whole numbers that stay steady while the scene runs, matching what is drawn on the canvas. The counter names and values are clearly readable and stay on their own lines without wrapping or clipping.

3. Look away for a moment, then look back at the Readout.
   Expected: the tick value has moved on from where you left it and is still climbing. No counter is blank, stuck on a dash, or showing a nonsensical value.

4. Click Reset in the Scenarios section while the simulation is running.
   Expected: the scene restarts from its opening arrangement, the tick counter drops back to a low value near zero, and it starts climbing again. The body, particle and constraint counts still match the scene after the restart.
