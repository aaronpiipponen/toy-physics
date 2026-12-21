# Drag a body at phone width

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with no error. The readout showing tick, bodies, particles and constraints, the tool buttons and the display toggles appear above a canvas that fills most of the remaining page. The cloth patch and three solid filled circles are visible, and the scene is animating.

2. Wait until the solid circles settle on or near the bottom of the canvas, then click the Drag button.
   - Expected: the Drag button accepts the click and the scene keeps running. Finding and pressing a circle on the canvas is your next action.

3. Press and hold on one of the solid circles, then move the pointer slowly toward an open part of the canvas while keeping the button held.
   - Expected: a thin bright ring marks the held body. The body starts moving toward the pointer within a short moment, rather than disappearing, staying where it was, or jumping straight onto the pointer. As you keep moving the pointer, the body keeps following it and remains visible in the scene.

4. Hold the pointer still in the open part of the canvas for a moment.
   - Expected: the marked body settles close to the pointer and stays there while you continue holding it. The rest of the scene continues moving, and the readout keeps advancing.

5. Release the pointer.
   - Expected: the ring around the body disappears. The body is no longer pulled toward the pointer and falls back toward the floor under gravity, remaining visible on the canvas.

6. With Drag still selected, press and release on an empty part of the canvas well away from the cloth and circles.
   - Expected: nothing is grabbed or marked, no item moves toward the pointer, and the scene continues normally.
