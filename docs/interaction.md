# Physics playground controls

The playground provides pointer and keyboard tools, camera controls, display toggles and playback controls.

## Pointer tools

The tool buttons select one tool at a time. Selecting the same tool again clears the selection.

- **Drag** selects the tool. A canvas press grabs the nearest unpinned particle or body and marks it. Moving the pointer pulls the target toward the pointer. Releasing the pointer ends the drag.
- **Add body** selects the tool and places one body at the center of the view. A canvas press with Add body selected places a body at the press point.
- **Add cloth** selects the tool. A canvas press with Add cloth selected places a cloth patch with its top-left corner at the press point. The patch has a pinned top row, and the other rows swing under gravity and wind.
- **Erase** selects the tool. A canvas press with Erase selected removes the nearest particle or body at the press point. Erasing an item wakes every body in the world.

When no target is under the press point, Drag and Erase do not change the scene.

While a pointer drag is held, other pointer presses on the canvas are ignored, as are the arrow keys and the `G`, `B`, `C` and `E` keys. The playback keys `P`, `.` and `R` act during a pointer drag and a keyboard grab.

## Camera controls

The camera buttons pan and zoom the view.

- **Pan left**, **Pan right**, **Pan up** and **Pan down** move the view 80 CSS pixels per press.
- **Zoom in** and **Zoom out** change the zoom by a factor of 1.25 per press, between 0.5 and 4 CSS pixels per world unit, while keeping the center of the view fixed.

## Display toggles

The toggle buttons switch display options on and off and keep their state until toggled again. **Trails** and **Collision shapes** start off, and **Stats** starts on.

- **Trails** shows or hides the recent path of each particle and body over the last 60 fixed ticks.
- **Collision shapes** shows or hides the outline of each body.
- **Stats** shows or hides the **Readout** section while keeping the space it occupies.

## Playback controls

**Pause** pauses or plays the simulation, and its label changes to **Play** while paused. **Reset** rebuilds the preset shown in the **Preset** list at tick zero, returns the camera to its default view and keeps the paused or playing state. When the system requests reduced motion, the simulation starts paused and the button reads **Play**.

## Touch controls

Touch pointers operate the canvas tools and the panel buttons. Touch presses on the canvas use the selected tool in the same way as pointer presses, and touches on the controls select or switch them. A touch drag with **Drag** selected pulls the grabbed target toward the touch point. Touch input on the canvas does not scroll the page.

## Keyboard controls

The keyboard keys operate playback, advance the simulation by one tick, reset the world and operate the pointer tools.

- `P` pauses or plays the simulation and updates the **Pause** button in the same way as a button press.
- `.` advances the simulation by one fixed tick.
- `R` acts in the same way as **Reset**.
- The arrow keys move the keyboard crosshair 20 CSS pixels per press.
- `G` grabs the nearest grabbable target at the crosshair, and pressing `G` again releases the grab.
- `B` adds a body at the crosshair.
- `C` adds a cloth patch at the crosshair.
- `E` erases the nearest target at the crosshair.

The crosshair starts at the canvas center and appears when the first keyboard tool key or arrow key is pressed. While a keyboard grab is held, the arrow keys move the grab point, `G` releases the grab, and pointer presses on the canvas and the `B`, `C` and `E` keys are ignored. Changing the tool or resetting the world ends a held drag or keyboard grab. With no grab held and no target at the crosshair, `G` and `E` do not add, erase or move anything.
