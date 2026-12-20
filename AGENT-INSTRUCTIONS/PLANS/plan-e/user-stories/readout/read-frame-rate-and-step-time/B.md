# B: Read the frame rate and step time

1. Open the playground at the address given for this run in a desktop browser window.
   Expected: the Readout section lists a line named step and a line named fps among the counters. Both show live numbers, not blank space, dashes or zero forever.

2. Watch the line named step for a few seconds while the scene runs.
   Expected: the step value is a small positive time in milliseconds with two decimal places, for example 0.01 or 0.02. It updates as the scene keeps running and stays readable.

3. Watch the line named fps for a few seconds.
   Expected: the fps value is a positive whole number that stays in a plausible range for the browser's display, for example around 60 in a normal desktop browser. It updates as frames pass and does not flicker between wildly different values on a quiet scene.

4. Look at both lines together with the tick counter.
   Expected: step and fps sit in the same Readout section as tick and the scene counts, on their own lines, with their names and values in the same readable style. The digit widths stay steady as the numbers update, so the surrounding panel does not jitter or look unstable.
