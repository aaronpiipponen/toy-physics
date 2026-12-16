# Interaction controls

The page controls cover the pointer tools, the camera, the view toggles and the keyboard.

## Tools

Select a tool, then act on the canvas with a pointer or a touch.

- **Drag** pulls the nearest loose particle or the body under the point toward the pointer.
- **Add body** adds a falling circle at the point.
- **Add cloth** adds a cloth patch at the point.
- **Erase** removes the nearest particle or body at the point, together with its constraints.

The selected tool carries a pressed state in the panel.

## Camera

- **Pan left**, **Pan right**, **Pan up** and **Pan down** move the view one step in that direction.
- **Zoom in** and **Zoom out** change the view scale around the center of the canvas.

Camera changes move the view only. The world and its contents stay in place.

## View toggles

- **Trails** shows a path through the recent positions of every body and particle. Select the toggle again to hide the paths.
- **Collision shapes** strokes the outline of every body beyond its fill. Select the toggle again to hide the strokes.
- **Stats** hides the four counters in the panel. Select the toggle again to show the counters with current values. The simulation keeps advancing while the counters are hidden.

Each toggle carries a pressed state while its view is on.

## Pause, step and reset

- **Pause** stops the simulation and reads **Play** while paused. Select **Play** to resume.
- **Reset** rebuilds the opening world and returns the camera to the opening framing.

The keyboard runs the same controls.

- **Space** toggles pause through the **Pause** and **Play** button state.
- **Period** advances the world by one tick while paused.
- **R** resets the world through **Reset**.

## Keyboard tools

- **1** selects **Drag**.
- **2** selects **Add body**.
- **3** selects **Add cloth**.
- **4** selects **Erase**.
- **Enter** applies the selected tool at the center of the canvas.
- **Enter** again releases a drag started with the keyboard.
