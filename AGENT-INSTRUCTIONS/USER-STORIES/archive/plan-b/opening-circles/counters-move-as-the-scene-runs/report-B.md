# Report B: opening-circles/counters-move-as-the-scene-runs

## Steps and results
- Step: Open the playground in a fresh tab and read the counters in the header.
  Result: pass
  Actual: Header counters were visible and legible: `tick 450`, `bodies 3`, `particles 60`, `constraints 104` (screenshot shortly after showed `tick 454`). Three white circles were visible in the playground area, matching `bodies 3`.

- Step: Note the `tick` value, wait a couple of seconds in the running scene, and read `tick` again.
  Result: pass
  Actual: `tick` increased from 450 to 684, and continued to 852 on the next read. It did not stay at its opening value while the scene was running.

- Step: Watch the circles fall and settle on the floor, then read the counters again and compare them with what is on screen.
  Result: pass
  Actual: By the first screenshot the three circles were already resting on the floor line at the bottom of the playground, and they stayed in the same positions in later screenshots. At `tick 852`, counters read `bodies 3`, `particles 60`, `constraints 104` — `bodies` still matched the 3 visible circles. No counter was blank or frozen at zero.

- Step: Wait a few more seconds with the circles at rest and read the counters once more.
  Result: pass
  Actual: With the circles still at rest in identical positions, `tick` increased again from 852 to 1020, and then to 1268. `bodies` remained 3 throughout, still agreeing with the 3 visible circles.

## What works well
- Header counters are legible against the dark background and update live as the scene runs.
- `tick` keeps advancing both while the scene is settling and after the circles have come to rest.
- `bodies` consistently matches the number of circles visible in the opening scene (3).
