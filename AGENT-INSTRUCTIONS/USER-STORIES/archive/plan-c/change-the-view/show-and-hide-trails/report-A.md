# Report A: change-the-view/show-and-hide-trails

## Steps and results
- Step: Open the base URL and view the initial scene at the available viewport.
  Result: pass
  Actual: The page loaded with 3 bodies, 60 cloth particles and 104 constraints, and the controls including Trails were present.

- Step: Turn Trails on, pause the scene, add a body high on the canvas, then resume and capture consecutive frames.
  Result: pass
  Actual: While falling from x=800, y=120, the body drew a thin light-gray vertical trail behind it from its spawn point to its current position (visible at ticks 2000, 2008, 2022, 2049 and 2061). No trail was shown for stationary bodies or for the stationary cloth.

- Step: Turn Trails off while a body is moving, then observe whether the trail disappears and the scene keeps running.
  Result: pass
  Actual: A falling body had a visible light-gray trail at tick 3791. After clicking Trails off, the next frame at tick 3835 had no trail, while the body continued falling through frames at ticks 3845, 3897 and 3921. Turning Trails back on later made trails appear again.

- Step: Check particle trails and whether they are distinguishable from cloth constraint lines.
  Result: pass
  Actual: Added a small 4x3 cloth, erased its pinned top row, and resumed. The falling cloth particles drew four teal/cyan vertical trails while the remaining cloth constraint lines stayed violet/purple. The body trail was pale gray/white. The trail colors and their placement behind moving items made them easy to tell apart from the fixed constraint lines.

- Step: Evaluate the story at phone width.
  Result: blocked (not verified)
  Actual: The browser stayed at a 1280x720 viewport. Keyboard zoom attempts (Control+Equal, Control+Shift+Equal, Control+=) did not change the viewport or trigger a narrower responsive layout, and no viewport-resize tool was available. Phone-width layout, touch access to Trails and trail visibility at that width could not be observed.

## Ambiguities
- Phone-width behavior is unverified because the test browser could not be set to a phone-sized viewport. Conclusions about desktop behavior do not establish that the Trails button or trails remain usable at phone width.

## Improvements
- The Trails button's on/off state was not visually obvious in the page; a clearer pressed/active treatment would help users confirm the toggle state before a moving object appears.
- Fading or shortening the oldest portion of long trails could keep dense multi-particle cloth motion more readable, especially when many particles are falling at once.

## What works well
- The Trails toggle reliably turns trail drawing on and off.
- Trails appear behind both moving bodies and moving cloth particles.
- Turning trails off removes them immediately without pausing the simulation.
- Trails and cloth constraint lines use distinct colors and are easy to distinguish in the observed frames.
