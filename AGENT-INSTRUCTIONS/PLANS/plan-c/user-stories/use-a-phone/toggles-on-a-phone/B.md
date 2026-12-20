# B: Toggles on a phone

1. Open the playground at the address given for this run in a phone-size viewport about 390 by 844 pixels, using touch input if the browser offers it. Look over the top of the page and the canvas.
   Expected: the Toggles section shows Pause, Trails, Collision shapes and Stats, all fully on screen and tappable. The counter readout is visible at the top with the tick climbing, and the canvas below is showing the moving scene.

2. Tap Trails.
   Expected: thin trail lines appear behind the moving round bodies and the swaying cloth dots on the canvas. Tap Trails again.
   Expected: the trail lines disappear from the canvas.

3. Tap Collision shapes.
   Expected: a contrasting outline appears around each round body and follows it as it moves. Tap Collision shapes again.
   Expected: the outlines disappear from all the bodies.

4. Tap Stats.
   Expected: the counter readout disappears from the top of the page. The canvas keeps animating with the scene still moving.

5. Wait a couple of seconds, then tap Stats again.
   Expected: the counter readout reappears with the tick higher than before it was hidden, and the bodies, particles and constraints counters still readable.

6. Tap Stats once more to hide the readout, then tap it again to show it. Leave the readout shown and no trails or collision outlines on.
   Expected: the readout hides and shows on each tap, and the page does not scroll or zoom while tapping the controls.
