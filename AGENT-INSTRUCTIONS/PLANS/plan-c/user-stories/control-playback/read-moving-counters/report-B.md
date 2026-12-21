# Report B: control-playback/read-moving-counters

Tested against http://127.0.0.1:8911/ using the tester visual browser.

Note: the tester browser session opened at viewport 1280x720 and exposes no viewport-resize action, so step 1's phone size (about 390x844) could not be set. All steps were tested at 1280x720. The phone-width layout, especially "no counter label or number is cut off", is therefore unverified.

## Steps and results
- Step 1: Opened http://127.0.0.1:8911/ (at 1280x720, see note above).
  Result: pass (phone viewport unverified)
  Actual: The page loaded with the readout above the canvas showing `tick 776  bodies 3  particles 60  constraints 104`, each with a readable number. bodies was 3, particles 60 (> 0), constraints 104 (> 0). The canvas showed the cloth grid and three circles and was animating (tick advanced 776 -> 1268 on the next screenshot).

- Step 2: Took screenshots a few seconds apart without interacting.
  Result: pass
  Actual: tick increased steadily (776 -> 1268) while the cloth and circles moved. bodies stayed 3, particles stayed 60, constraints stayed 104. At 1280px wide no counter label or number was cut off.

- Step 3: Clicked "Pause", waited, took screenshots, then clicked the same control again ("Play").
  Result: pass
  Actual: Pause changed the button label to "Play"; tick held at 2058 across two screenshots several seconds apart and the canvas stayed frozen. Clicking "Play" changed the label back to "Pause"; tick continued from 2058 (2058 -> 2544 on the next screenshot) and the canvas animated again.

- Step 4: Pressed `P`, noted tick, pressed `.` once, then pressed `.` four more times with pauses between.
  Result: pass
  Actual: `P` paused (button showed "Play", tick frozen at 2912). First `.` moved tick 2912 -> 2913 (+1) and the next screenshot showed it still 2913 with only a tiny single-step change on the canvas. The next four `.` presses gave 2913 -> 2914 -> 2915 -> 2916 -> 2917, each exactly +1, holding still between presses (no continuous running).

- Step 5: Pressed `P` again.
  Result: pass
  Actual: Button changed back to "Pause", tick increased from the stepped value (2917 -> 3399 on the next screenshot) and the canvas was animating again.

- Step 6: Clicked "Reset".
  Result: pass
  Actual: tick dropped from the thousands (previous observed 3399, and higher before Reset) to 768 by screenshot time and was climbing again. The cloth grid and circles returned to the opening positions, and counters read bodies 3, particles 60, constraints 104 — the opening values from step 1.

- Step 7: Let the scene run, then pressed `R`.
  Result: pass
  Actual: tick dropped back to 694 by screenshot time and was climbing again. The scene returned to the opening arrangement (cloth grid and three circles in their starting positions), and counters read bodies 3, particles 60, constraints 104, the opening values.

## Improvements
- A short on-screen hint of the keyboard shortcuts (`P`, `.`, `R`) would make them discoverable, since the story relies on them but the page shows only buttons.

## What works well
- The readout labels and numbers were clear and readable, and bodies/particles/constraints stayed stable at 3/60/104 through pause, stepping, resume, Reset and `R`.
- Pause/resume via both button and `P` works consistently: tick stops immediately and resumes from the exact stopped value.
- Single-step `.` while paused advances tick by exactly one each time with a tiny canvas step and no drift between presses.
- Reset button and `R` key both reliably restore the opening arrangement and counters and restart the tick from a low value.
