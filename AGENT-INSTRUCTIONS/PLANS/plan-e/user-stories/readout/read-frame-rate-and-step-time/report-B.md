# Report B: readout/read-frame-rate-and-step-time

## Steps and results
- Step 1: Opened http://127.0.0.1:8912/ in the desktop browser window and read the Readout section.
  Result: pass
  Actual: The Readout section lists tick, step, fps, bodies, particles and constraints. Initially tick 567, step 0.03, fps 60, bodies 3, particles 60, constraints 104. Both step and fps show live numbers, not blank space, dashes or zero.

- Step 2: Watched the step line for several seconds while the scene ran.
  Result: pass
  Actual: Observed values over successive reads: 0.03, 0.01, 0.01, 0.04, 0.07, 0.02, 0.02, 0.08, 0.15. Every value is a small positive time in milliseconds with two decimal places, it updates while tick advances (tick 567 -> 1309 -> 1517 -> 1767 -> 1983 -> 2234 -> 3397 -> 3651 -> 4151), and it stays readable.

- Step 3: Watched the fps line for several seconds.
  Result: pass
  Actual: Observed values: 60, 60, 60, 60, 60, 60, 59, 60, 60. fps is a positive whole number in a plausible desktop range (59-60), it updates as frames pass (60 -> 59 -> 60), and it does not flicker between wildly different values on the quiet default scene.

- Step 4: Compared step and fps with tick and the scene counts in the Readout section, across screenshots taken at different times.
  Result: pass
  Actual: tick, step, fps, bodies, particles and constraints each sit on their own line in the same Readout section, with the lower-case name followed by its value in the same readable style. The counters' positions, and the panel below (Tools, Toggles, Pause, Scenarios, Reset), stayed at the same coordinates across screenshots while numbers changed width (tick 558 -> 2811 -> 4151, step 0.02 -> 0.15, fps 60 -> 59), so the panel did not jitter or shift.

## Improvements
- None needed for this story.

## What works well
- step and fps are added to the existing Readout list in the same name-value style as tick and the body/particle/constraint counts.
- step always shows exactly two decimal places and updates live.
- fps updates between 59 and 60 on the running scene and stays within a plausible range without flicker.
- The Readout and surrounding panel layout remain fixed while the counter digits change.
