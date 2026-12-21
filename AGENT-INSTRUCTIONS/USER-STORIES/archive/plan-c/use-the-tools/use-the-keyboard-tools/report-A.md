# Report A: use-the-tools/use-the-keyboard-tools

Environment note: the tester browser ran at 1280x720, not phone width, and no viewport-resize tool was available, so phone-width layout was not verified. Canvas centre in this run is about (640, 405).

## Steps and results

- Step: Reload the page, then press ArrowRight once to reveal the crosshair.
  Result: pass
  Actual: Crosshair appears at about (658, 405), one 20px step from the canvas centre (~640, 405). The crosshair is not drawn before the first arrow key is pressed.

- Step: Move the crosshair with the arrow keys (ArrowRight x2, ArrowLeft, ArrowDown x15, ArrowUp x16).
  Result: pass
  Actual: Each press moves the crosshair 20px in the pressed direction (658->678->658 horizontally; 405->425->...->705->...->385 vertically). Reversing returns it to the same position.

- Step: Press B with the crosshair at (658, 405) while the simulation is running, then while paused with the crosshair at (658, 385).
  Result: pass
  Actual: Bodies went 3->4; the new body appeared at the crosshair's x (658) and fell straight down to the floor under it. While paused, the new body stayed centred exactly at the crosshair (658, 385) and bodies went 4->5.

- Step: Move the crosshair to the body resting at (658, 704), press G, move up with ArrowUp x10, then press G again.
  Result: pass
  Actual: G put a red ring around the body at (658, 704). ArrowUp x10 pulled it up to (658, 505), held at the crosshair. The second G removed the ring and the body fell back to the floor. Pressing G with the crosshair in empty space at (658, 385) did nothing (no ring, no movement, no count change).

- Step: Press C with the crosshair at (658, 505).
  Result: pass
  Actual: Particles went 60->72 and constraints 104->121; a 4x3 pinned cloth patch appeared with its top-left corner at the crosshair (spans about x 658..719, y 505..551).

- Step: Press E with the crosshair at (658, 505), on the top-left particle of the new patch.
  Result: pass
  Actual: Particles went 72->71 and constraints 121->119; the nearest particle (top-left at the crosshair) was removed and the rest of the patch remained.

- Step: Check the canvas readout after each key.
  Result: pass
  Actual: tick counts while running and froze at 20403 while paused; bodies/particles/constraints updated as recorded above.

## Bugs

### First toolbar row shifts sideways as the tick counter gains digits
- Steps: Load the page (tick ~638) and note the first toolbar row; let the simulation run until the tick readout is 4 or 5 digits (e.g. tick 1874 and 10067) and look again.
- Expected: The Drag / Add body / Add cloth / Erase / Pause / Trails buttons stay at fixed positions while the simulation runs.
- Actual: Drag moves 466 -> 475 -> 484 px and Trails moves 995 -> 1004 -> 1013 px as tick grows from 3 to 5 digits; the second toolbar row stays fixed. The readout and the first row of buttons appear to share a single inline flow, so the toolbar misaligns and buttons can shift under the pointer during play.

## Improvements

- The crosshair and keyboard shortcuts have no discoverability: the crosshair is not visible on load, and nothing on the page mentions the arrow keys or G/B/C/E. Show a hint or the crosshair as soon as the canvas has keyboard focus.
- No toolbar button shows an active/targeted state after a keyboard action (B, C, E or G), so the only feedback is the canvas and readout.
- Phone-width behaviour could not be exercised by this tester setup; it should be checked on a real narrow viewport, especially whether the toolbar wraps and whether the canvas centre crosshair remains reachable there.

## What works well

- Arrow keys reliably move the crosshair in 20px steps and the crosshair returns to the same place when reversed.
- B adds a body exactly at the crosshair (confirmed while paused, where the body stayed centred at the crosshair).
- G grabs only what is at the crosshair (empty-space G does nothing), the red ring makes the grabbed item clear, and the grabbed body tracks the crosshair as it is pulled.
- G again releases cleanly and the body resumes falling.
- C places a cloth patch at the crosshair and updates the readout correctly.
- E removes the nearest particle at the crosshair and updates particles and constraints.
