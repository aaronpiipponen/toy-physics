# Physics playground controls

The playground provides pointer and keyboard tools, camera controls, display toggles and playback controls.

## Pointer tools

The tool buttons select one tool at a time. Selecting the same tool again clears the selection.

- **Drag** grabs the nearest grabbable target and marks it. Moving the pointer pulls the target toward the pointer. Releasing the pointer ends the drag.
- **Add body** selects the tool and places one body at the center of the view. A canvas press with Add body selected places a body at the press point.
- **Add cloth** adds a cloth patch at the pointer. Its unpinned rows swing under gravity and wind.
- **Erase** removes the nearest particle or body at the pointer. Erasing an item wakes every body in the world.

While a pointer drag is held, other pointer presses are ignored, as are the arrow keys and the `G`, `B`, `C` and `E` keys. The playback keys `P`, `.` and `R` act during a pointer drag.

## Camera controls

The camera buttons move the view across the world.

- **Pan left**, **Pan right**, **Pan up** and **Pan down** move the view 80 CSS pixels per press.
- **Zoom in** and **Zoom out** change the zoom by a factor of 1.25 per press, between 0.5 and 4 CSS pixels per world unit.

## Display toggles

The toggle buttons switch display options on and off and keep their state between actions.

- **Trails** shows or hides the recent path of each particle and body over the last 60 fixed ticks.
- **Collision shapes** shows or hides the outline of each body.
- **Stats** shows or hides the counter readout while keeping the space it occupies.

## Playback controls

**Pause** pauses or plays the simulation, and its label changes to **Play** while paused. **Reset** restores the opening scene.

## Touch controls

Touch pointers operate the canvas tools and the panel buttons. A touch drag pulls a grabbed target, a touch press adds or erases at the touched point, and touching a tool or toggle selects or switches it. Touch input on the canvas does not scroll the page.

## Keyboard controls

The keyboard keys operate playback, advance the simulation by one tick, reset the world and operate the pointer tools.

- `P` pauses or plays the simulation and updates the **Pause** button in the same way as a button press.
- `.` advances the simulation by one fixed tick.
- `R` resets the world to the opening scene.
- The arrow keys move the keyboard crosshair 20 CSS pixels per press.
- `G` grabs the nearest grabbable target at the crosshair, and pressing `G` again releases the grab.
- `B` adds a body at the crosshair.
- `C` adds a cloth patch at the crosshair.
- `E` erases the nearest target at the crosshair.

The crosshair starts at the canvas center and appears when the first keyboard tool key or arrow key is pressed. While a keyboard grab is held, the arrow keys move the grab point and pointer presses and the `B`, `C` and `E` keys are ignored. Changing the tool or resetting the world ends a held grab. When no target is at the crosshair, `G` and `E` do nothing.
