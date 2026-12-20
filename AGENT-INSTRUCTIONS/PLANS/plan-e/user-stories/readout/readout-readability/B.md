1. Open the playground in a browser window sized to 960 by 540.
   Expected: all six counters — tick, step, fps, bodies, particles and constraints — appear together in the single Readout section near the top of the panel, with a visible Readout caption. Each counter shows its label and value on one line.

2. Check the size and alignment of the readout text.
   Expected: every label and every value is legible at normal zoom (12 pixels or larger), sits on an even baseline, and does not overlap another counter or the panel border.

3. Watch the readout while the scene runs and the numbers change for several seconds, including ticks climbing into the hundreds or thousands.
   Expected: the readout stays in the same fixed spot; the numbers change without the rows shifting sideways, wrapping to a second line or being cut off. Step and fps values fit beside their labels as they change.

4. Resize the browser to 390 by 844.
   Expected: all six counters remain visible in the same single Readout section. Each caption, label and value is still on one line, legible at normal zoom, and not clipped, wrapped or overlapping its neighbours or the panel edge.

5. Let the scene run at phone width until tick has grown well past its opening value.
   Expected: the growing tick value still fits on its line and the readout remains fixed and readable, with no horizontal overflow of the panel.
