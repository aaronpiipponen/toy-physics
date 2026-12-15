# Tools, camera, toggles and keyboard controls

Interaction lives in `js/app.js` (controls), `js/main.js` (pointer, keyboard and the frame loop) and the recorded events in `js/events.js`. Live input reaches the world only through `recordEvent`; a pointer handler never writes the world directly.

## Tools

The Tools group in `index.html` holds four tools, the selected one marked with `aria-pressed="true"`. Drag grabs the nearest unpinned particle within 24 pixels of the pointer, else the body whose outline contains it, and holds the target toward the pointer for the drag; a grabbed body wakes and is pulled toward the pointer rather than placed on it, so it keeps colliding while held. Add body drops a circle at the pointer. Add cloth adds a cloth patch at the pointer. Erase removes the body or particle under the pointer and wakes every body in the world. Touch pointers work the same way at phone size.

## Camera

The Camera group pans and zooms the view. Zoom changes by a factor of 1.25 per press. Dragging empty canvas with the Drag tool pans. Resizing the canvas keeps the world scale and clamps every body inside the resized world. The canvas backing store uses the device pixel ratio and drawing happens in CSS pixels.

## Toggles

The Toggles group holds Pause, Step, Trails, Shapes and Stats, each on toggle marked with `aria-pressed="true"` and visibly pressed. Trails draw the recent positions of bodies and particles. Shapes stroke the collision outline of each body. Stats shows and hides the readout, which carries tick, body, particle and constraint counts plus frame rate and step time.

## Keyboard

Every pointer tool and button has a keyboard equivalent, listed in each control's `title`: `V` Drag, `B` Add body, `C` Add cloth, `E` Erase, `Space` pause, `.` single-step, `R` reset, `T` trails, `H` shapes, `S` stats, `+` and `-` zoom, `0` reset view, and the arrow keys pan.
