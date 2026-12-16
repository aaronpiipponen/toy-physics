# Counters move as the scene runs

1. Open the playground in a fresh tab and read the counters in the header.
   Expected: the counters are visible and legible, and `bodies` shows a
   number that matches the circles in the opening scene.

2. Note the `tick` value, wait a couple of seconds in the running scene,
   and read `tick` again.
   Expected: `tick` has increased. It does not stay at its opening value
   while the scene is visibly running.

3. Watch the circles fall and settle on the floor, then read the counters
   again and compare them with what is on screen.
   Expected: `tick` is still advancing after the circles have come to rest,
   and `bodies` still matches the number of circles visible in the
   playground area. Neither counter is blank, frozen at zero, or wildly
   out of step with the scene.

4. Wait a few more seconds with the circles at rest and read the counters
   once more.
   Expected: `tick` has increased again, and `bodies` is unchanged and
   still agrees with the visible circles.
