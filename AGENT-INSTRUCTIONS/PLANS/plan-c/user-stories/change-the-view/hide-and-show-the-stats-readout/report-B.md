# Report B: change-the-view/hide-and-show-the-stats-readout

## Steps and results
- Step: Set viewport to ~390x844 and open the playground page.
  Result: pass (with limitation)
  Actual: The page loaded at http://127.0.0.1:8911/ and the readout showed `tick 779 bodies 3 particles 60 constraints 104` at top-left, with controls around it and the canvas below. The given browser tools expose no way to set the viewport size, so the session stayed at the default 1280x720 viewport instead of 390x844. The phone-size check was not performed; this is recorded as a limitation/ambiguity below.
- Step: Click the Stats button.
  Result: pass
  Actual: The whole readout (labels `tick`, `bodies`, `particles`, `constraints` and all numbers) disappeared. The second row of controls (Collision shapes, Stats, Reset, Pan/Zoom) stayed at identical positions, and the canvas stayed where it was with the cloth/bodies drawn. First-row buttons were at 475px before and after the click (they had moved from 466px earlier only when the tick grew from 3 to 4 digits; see Bugs).
- Step: Wait about three seconds without touching the controls.
  Result: pass
  Actual: The readout stayed hidden, no error or blank region appeared over the canvas, and the scene kept advancing: after re-showing, the tick had moved from 779 to 4187 (and later 6621), confirming the world loop kept running while hidden. The settled cloth and resting bodies looked visually unchanged across screenshots.
- Step: Click the Stats button again.
  Result: pass
  Actual: The readout reappeared at the same top-left position with `tick 4187 bodies 3 particles 60 constraints 104`; the tick was clearly larger than 779 and the other counters were readable. Second-row controls and canvas stayed in place, and first-row buttons stayed at the same positions (475px).
- Step: Click Stats to hide, wait, and click again to show.
  Result: pass
  Actual: The readout hid, then returned in the same place showing `tick 9238 bodies 3 particles 60 constraints 104`, again higher than the previous value, with controls unmoved.

## Bugs
### First-row tool buttons shift when the tick readout gains a digit
- Steps: Open the page, note Drag at x=466 while tick is 779 (3 digits), click Stats to hide and later show; with tick at 4187/6621 (4 digits), Drag is at x=475 and all first-row buttons (Drag, Add body, Add cloth, Erase, Pause, Trails) are shifted 9px right.
- Expected: Tool buttons stay exactly where they are, none jumping, shifting or resizing while the readout updates and the scene runs.
- Actual: The first row of controls shifts horizontally by roughly one character width each time the tick readout changes digit count, because the readout shares the header layout row with those buttons. Hiding/showing at a fixed digit count does not shift them, but the running counter does, and the row will jump again at 5 digits.

## Improvements
- Take the stats readout out of the header's flow (for example, position it independently of the tool-button rows) so its changing width can never move the controls.
- Allow the test harness to set the browser viewport to a phone size (390x844) so mobile wrapping/layout of the readout and controls can actually be tested; the current browser tools left the session at 1280x720.

## What works well
- The Stats button reliably toggles the entire readout (labels and values) off and on.
- The readout returns to the exact same top-left position and shows clearly advanced, readable tick and counter values after being hidden.
- The simulation keeps advancing while the readout is hidden, with no errors or blank canvas areas.
