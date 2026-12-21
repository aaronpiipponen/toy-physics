# Read the counters clearly at desktop and phone width - detailed steps

1. Set the browser viewport to a desktop size, about 960 pixels wide and 540 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the readout shows the six counters tick, step ms, fps, bodies, particles and constraints together in one fixed region of the panel. Each label sits beside its value on the same line, all text is comfortably legible (at least 12 pixels high), and no label or value is clipped or wrapped.

2. Let the scene run for a few seconds while watching the readout.
   - Expected: tick, step ms and fps change as the scene runs; the changing digits stay inside their rows and the rest of the panel does not shift; labels read as secondary text and values as the brighter primary text.

3. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, keeping the page open (or open it again at that size).
   - Expected: the readout is still one fixed region at the top of the panel; all six labels and values are still fully visible on single lines, at least 12 pixels high, with no clipping, no wrapping and no horizontal scrollbar on the page.

4. At phone width, select Pause, select Play and select Reset.
   - Expected: tick stops and resumes, and Reset returns the counters to 3 bodies, 60 particles and 104 constraints near tick 0. The counter values remain readable and stay inside their rows while they update.
