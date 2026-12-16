# Watch the counters move

1. Open the playground in a fresh tab and read all the counters in the
   header.
   Expected: all four counters — `tick`, `bodies`, `particles` and
   `constraints` — are visible and legible, none is blank, and
   `bodies`, `particles` and `constraints` are all showing non-zero
   numbers that suit a scene with circles and a cloth patch.

2. Note the `tick` value, wait a couple of seconds in the running scene,
   and read `tick` again.
   Expected: `tick` has increased. It does not stay at its opening value
   while the scene is visibly running.

3. Watch the circles fall and settle on the floor, then read the counters
   again and compare them with what is on screen.
   Expected: `tick` is still advancing after the circles have come to rest,
   and `bodies` still matches the number of circles visible in the
   playground area. No counter is frozen at zero or wildly out of step with
   the scene.

4. Wait a few more seconds with the scene untouched and read the counters
   once more.
   Expected: `tick` has increased again, while `bodies`, `particles` and
   `constraints` are unchanged — nothing was added or removed, so their
   numbers must not drift.
