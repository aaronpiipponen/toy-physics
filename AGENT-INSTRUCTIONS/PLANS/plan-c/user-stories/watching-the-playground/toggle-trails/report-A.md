# Report A: watching-the-playground/toggle-trails

## Steps and results
- Step: Opened the playground in a fresh tab; the opening scene was running (tick counter advancing, `bodies 3 particles 60 constraints 104`), with a cloth patch at upper left and three white circles falling toward the floor. The header included a **Trails** button.
  Result: pass
  Actual: Scene running as described; no trail lines were visible in the opening screenshot (the objects had already settled).

- Step: Clicked **Trails** to switch trails on, then reset the scene so circles fell again and captured screenshots mid-fall (ticks 20–98).
  Result: pass
  Actual: Each falling circle acquired a thin purple trail line trailing above it, growing longer as the circle fell (clearly visible at ticks 44, 70, 81, 90 and 98). At tick 20 there was no line yet; the line appeared from about tick 30 onward.

- Step: Clicked **Trails** again to switch trails off, then reset the scene and captured screenshots mid-fall (ticks 16–54).
  Result: pass
  Actual: The falling circles showed no trail lines at all, in contrast to the trails-on run under identical conditions.

- Step: Mid-fall toggle-off check: with trails on and circles falling (trail visible at tick 31), clicked **Trails** and captured further screenshots at ticks 44, 57 and 69.
  Result: fail
  Actual: The purple trail lines were still present and still attached to the circles at ticks 44, 57 and 69, growing as the circles fell, rather than disappearing when the toggle was switched off. (A subsequent fresh fall with trails off showed no trails, so the toggle does take effect; the already-drawn trace did not vanish at the moment of switching off in this check. Note the tool latency between actions in a running scene makes the exact click timing approximate.)

## Bugs
### Existing trail does not vanish immediately when Trails is switched off mid-fall
- Steps: Turn Trails on, reset so circles fall, wait until a purple trail line is visible behind a falling circle (seen at tick 31), then click Trails to switch trails off and screenshot again.
- Expected: The trace goes away when trails are switched off.
- Actual: Trail lines remained attached to the falling circles at ticks 44, 57 and 69 after the off click, continuing to extend with the circles. A later reset fall with trails off had no trails, so switching off stops new traces but did not clear the in-flight trace in this sequence.

## Improvements
- The Trails button shows no pressed/on state: it looks identical whether trails are on or off, so a user cannot tell the current setting from the button alone. A highlighted/pressed style (like a toggle) would help.
- Trails are on a rolling window and collapse once an object settles, which is fine, but for the cloth patch (mostly stationary) no trail effect was discernible; trails were clearly visible only on the falling circles in this scene.

## What works well
- Trails on: falling circles leave a clear purple trace of where they have just been, growing as they fall.
- Trails off: a fresh fall produces no trace lines at all.
- The toggle persists across Reset, so the on/off state carries into the next fall without re-clicking.
