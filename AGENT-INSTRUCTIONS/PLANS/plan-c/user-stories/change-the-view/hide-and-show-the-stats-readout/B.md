# Hide and show the stats readout while the scene runs

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout showing tick, bodies, particles and constraints with readable numbers, the controls around it, and an animating canvas. Note the current tick number and where the controls sit on the page.

2. Click the Stats button.
   - Expected: the whole readout, including its labels and numbers, disappears from view. The tool buttons, toggles and other controls stay exactly where they were, none jumping, shifting or resizing, and the canvas keeps its place and keeps animating.

3. Wait about three seconds without touching the controls.
   - Expected: the scene on the canvas keeps moving and the readout stays hidden, with no error or blank area replacing the canvas.

4. Click the Stats button again.
   - Expected: the readout reappears in exactly the same place on the page. Its tick number is clearly larger than the number you noted before hiding it, and the other counters show readable current values. Nothing else shifts position.

5. Click the Stats button once more to hide the readout, wait a second, and click it again to show it.
   - Expected: the readout hides and returns the same way, with the tick number higher again.
