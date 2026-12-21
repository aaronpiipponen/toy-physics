# Show and hide the trails behind moving items

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout and controls above an animating canvas. The cloth patch and three solid circles are visible.

2. Let the scene run for a few seconds, then click the Trails button.
   - Expected: thin coloured trails appear behind the moving cloth dots and along the paths the circles have taken. The trails follow the curves and swaying paths of the items rather than the straight lines that join neighbouring cloth dots. The scene keeps moving and the tick number keeps advancing.

3. Watch the canvas for two or three more seconds.
   - Expected: the trails keep updating with the items' latest motion. They stay attached to the moving dots and circles and do not stay frozen in their first shape.

4. Click the Trails button again.
   - Expected: every trail disappears at once. The cloth dots, constraint lines and solid circles remain visible, the scene keeps animating and the tick number keeps advancing.

5. Wait a couple of seconds, then click the Trails button once more.
   - Expected: trails reappear behind the items showing their recent motion. Switching the toggle on and off again works the same way.
