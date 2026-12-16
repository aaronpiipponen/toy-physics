# Interaction controls

This page describes the canvas tools, camera buttons, toggle buttons and keyboard controls.

## Pointer tools

Select a tool in the **Tools** group, then press on the canvas.

- **Drag** grabs the particle or body at the press point and pulls the target toward the pointer while the press is held.
- **Add body** adds a body at the press point.
- **Add cloth** adds a cloth patch at the press point.
- **Erase** removes the particle or body at the press point and wakes every body in the world.

Select the active tool again to clear the tool selection.

## Camera buttons

The **Camera** group holds the camera moves.

- **Pan left**, **Pan right**, **Pan up** and **Pan down** move the view.
- **Zoom in** multiplies the view scale by 1.25. **Zoom out** divides the view scale by 1.25. The view scale stays between 0.25 and 4.
- **Reset view** returns the view to the world origin at zoom one.

## Toggles

The **Toggles** group holds the display toggles beside **Pause**.

- **Trails** shows the recent positions of bodies and particles on the canvas. Switching **Trails** off clears the drawn trace at once.
- **Collision shapes** strokes the outline of every body on the canvas.
- **Stats** shows the counters readout. Turning **Stats** off hides the readout, and turning **Stats** on shows the readout again.
- **Pause** pauses the simulation and changes to **Play**. Select **Play** to resume the simulation.

A selected tool and an on toggle show a pressed state on the button.

## Keyboard controls

Arrow keys move the keyboard cursor on the canvas. The cursor appears on the first handled arrow or tool key and starts at the center of the world at that press. The cursor stays inside the world extent.

- Hold `G` to grab the target at the cursor. Arrow keys pull the grabbed target while `G` is held, and releasing `G` releases the target.
- Press `B` to add a body at the cursor.
- Press `C` to add cloth at the cursor.
- Press `E` to erase the item at the cursor.
- Press `Space` or `P` to pause the simulation or resume the simulation. The header lists the shortcuts.
- Press `S` while paused to advance the simulation by one tick.
- Press `R` to reset the world.
