# Report A: live-counters/read-counters-clearly

## Steps and results
- Step: Open http://127.0.0.1:8911/ at the browser's desktop viewport (1280x720) while the scene runs.
  Result: pass
  Actual: The panel shows the Readout group with all six rows — tick, step ms, fps, bodies, particles, constraints — each on one line with the label left-aligned and the value right-aligned. Values update live while the scene runs (observed tick 8 → 851 → 1891 → 3741 → 6416, step ms 0.30 → 0.02 → 0.01, fps 154 → 61 → 60; bodies 3, particles 60, constraints 104 steady). Nothing is cut off, wrapped or overlapping inside the readout at desktop width.
- Step: Narrow the page to a phone width while the scene runs and view the readout.
  Result: fail
  Actual: Could not be performed with the available browser tools: the tester browser exposes a fixed 1280x720 viewport and no resize/viewport tool, and keyboard zoom (Control+Minus) had no effect on the page (layout and viewport stayed 1280x720). The phone-width rendering of the readout is therefore unverified.

## Improvements
- Provide the tester browser with a way to set a phone-width viewport (or a resize tool) so this story's second half can be exercised.
- During the desktop run the counter values only showed up to 4 digits (tick ~6400); it would be worth checking the header/value columns still fit once tick reaches 5+ digits, which the fixed-width right-aligned value column appears able to do but was not observed.

## What works well
- At desktop width every readout label and value is legible at a glance, laid out on single lines in a stable two-column format with clear spacing and no truncation.
- The readout updates smoothly in real time while the scene is running, including the slowly changing step ms and fps values.
