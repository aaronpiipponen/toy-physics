# Report A: accessibility/reduced-motion-starts-paused

## Steps and results
- Step: Open the page at http://127.0.0.1:8912/ in the tester's visual browser to check that a reduced-motion request makes it load paused.
  Result: fail (precondition could not be reproduced)
  Actual: The tester browser did not request reduced motion (no prefers-reduced-motion emulation is available in the browser tool set, and the default context requests none). On a fresh load the page started running immediately: the counter read `tick 485` on the first screenshot after reload, and the toggle button was labelled "Pause". This is the expected non-reduced-motion behaviour, but it means the story's starting condition — the browser/OS asking for reduced motion — could not be established, so the initial paused state was not verified.
- Step: Click Pause to observe the paused presentation (button label and tick).
  Result: pass
  Actual: Clicking "Pause" changed the toggle to "Play" and the tick froze (screenshots taken after the click both showed `tick 1667`).
- Step: From the paused state, click Play once to check that the visitor can start the simulation with one click.
  Result: pass
  Actual: A single click on "Play" changed the toggle back to "Pause" and the simulation resumed (`tick 2147` on the next screenshot).

## Bugs
None observed. The reduced-motion initial state itself was not exercised, so a defect there would not have been visible in this run.

## Improvements
- The user-test browser tooling should expose `prefers-reduced-motion: reduce` emulation (or the story run should launch the browser with reduced motion enabled); without it this story cannot be verified.
- The page text tool exposes no pressed/aria-pressed state for the pause toggle, so the "pressed appearance" of Play could only be checked from an annotated screenshot where the annotation box obscures the button's own styling.

## What works well
- Manually pausing stops the tick and the toggle switches to Play; the tick stays frozen while paused.
- One click on Play resumes the simulation, matching the story's one-click start expectation.
