# Show and hide collision shapes around bodies

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout and controls above an animating canvas holding the cloth patch and three solid circles.

2. Click the Collision shapes button. If the solid circles have already settled at the bottom, click Reset and watch them fall again.
   - Expected: a thin bright outline traces the edge of every solid circle, including the three opening circles, and moves with each circle as it falls and settles. The cloth dots and the lines joining them do not get these body outlines. The scene keeps animating.

3. Wait until the circles come to rest, and watch the outlines around them.
   - Expected: each settled circle still carries its outline, aligned with its own edge. No outline is left behind where a circle used to be, and the cloth is unchanged.

4. Click the Collision shapes button again.
   - Expected: all the circles lose their outlines at once. The solid circles themselves remain visible and the scene keeps moving.

5. Click the Collision shapes button once more.
   - Expected: the outlines return around the circles at their current positions.
