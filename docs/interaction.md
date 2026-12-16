# Interaction controls

The page controls cover the pointer tools, the camera, the view toggles and the keyboard.

## Tools

Select a tool, then act on the canvas with a pointer or a touch.

- **Drag** pulls the nearest loose particle or the body under the point toward the pointer.
- **Add body** adds a falling circle at the point.
- **Add cloth** adds a cloth patch at the point.
- **Erase** removes the nearest particle or body at the point, together with its constraints.

The selected tool carries a pressed state in the panel. A pressed button has a filled accent background, and an unpressed button has the default background.

## Camera

- **Pan left**, **Pan right**, **Pan up** and **Pan down** move the view by 48px in that direction.
- **Zoom in** multiplies the view scale by 1.25 and **Zoom out** multiplies it by 0.8, around the center of the canvas.

Camera changes move the view only. The world and its contents stay in place.

## View toggles

- **Trails** shows a path through the recent positions of every body and particle. A path holds at most the 48 most recent positions of the item. Trails stroke in the accent color at width 2 px. Select the toggle again to hide the paths.
- **Collision shapes** strokes the outline of every body beyond its fill. Select the toggle again to hide the strokes.
- **Stats** hides the counters in the panel. Select the toggle again to show the counters with current values. The simulation keeps advancing while the counters are hidden.

Each toggle carries a pressed state while its view is on. A pressed toggle has a filled accent background.

## Pause, step and reset

- **Pause** stops the simulation and reads **Play** while paused. Select **Play** to resume.
- **Reset** rebuilds the selected preset at tick zero and leaves the camera framing in place.

The keyboard runs the same controls.

- **Space** toggles pause through the **Pause** and **Play** button state, even when a button has focus. The keyboard shortcuts do not act while typing in a form field.
- **Period** advances the world by one tick while paused.
- **R** resets the world through **Reset**.

## Keyboard tools

- **1** selects **Drag**.
- **2** selects **Add body**.
- **3** selects **Add cloth**.
- **4** selects **Erase**.
- **Enter** applies the selected tool at the center of the canvas. When that press starts a Drag grab because the center point holds a grabbable target, pressing Enter again releases the drag.
