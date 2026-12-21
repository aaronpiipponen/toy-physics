# Controls show a visible focus outline - detailed steps

1. Set the browser viewport to a desktop size, about 960 pixels wide and 540 pixels tall, open the playground at the address the tester session is configured to load, and press the Tab key.
   - Expected: focus lands on the Pause button and a clear purple outline appears around it, set slightly outside the button edge. The outline is easy to see against the panel background and is distinct from the button's resting fill.

2. Press Tab once more.
   - Expected: focus moves to Reset; Reset now shows the same clear purple outline, and the outline is gone from Pause.

3. Press Shift+Tab to move focus back to Pause.
   - Expected: the outline returns to Pause and Reset no longer shows it.

4. With Pause focused, press the Enter key (or the Space bar).
   - Expected: the scene freezes and Pause switches to its pressed accent while reading Play, and the focus outline remains visible around the pressed control.

5. Press Enter or Space again, then move focus to Reset and activate it.
   - Expected: the scene resumes and Pause returns to its neutral look; Reset shows its focus outline while focused and rebuilds the opening scene when activated. The outline is never lost or hidden behind a control.
