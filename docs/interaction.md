# Interaction controls

This page describes the tools, camera controls, toggles, keyboard shortcuts and touch input of the playground.

## Tools

Select a tool button, then use the canvas. Select the active tool button again to clear the tool.

**Drag** grabs the nearest unpinned particle within 24 world units of the pointer (24 pixels at the default zoom), or else the body under the pointer, and pulls the grabbed target toward the pointer. The grabbed target is marked. A grabbed body wakes. A press with no target in reach does nothing.

**Add body** adds a circle body at the pointer.

**Add cloth** adds a cloth patch pinned along its top row at the pointer.

**Erase** removes the nearest particle within 24 world units of the pointer (24 pixels at the default zoom), including pinned particles, or else the body under the pointer, and does nothing when no item is in reach. Erase releases a grab on the erased item and wakes every body.

## Camera

**Pan left**, **Pan right**, **Pan up** and **Pan down** shift the view by 60 CSS pixels. **Zoom in** and **Zoom out** scale the view by 1.25 about the canvas center from zoom 0.5 to 4.

**Reset** rebuilds the world and returns the camera to its default view.

## Toggles

**Pause** stops and resumes the simulation. Its label changes between **Pause** and **Play**.

**Trails** shows or hides recent-position trails for particles and bodies. **Collision shapes** shows or hides each body's collision outline. **Stats** shows or hides the counter readout.

**Trails** and **Collision shapes** start off, and **Stats** starts on. A pressed toggle button shows that its feature is on, and a pressed **Pause** button shows that the simulation is paused.

## Keyboard controls

| Key | Action |
| --- | --- |
| **Space** | Pause or resume the simulation |
| **.** | Advance one tick |
| **R** | Reset the world |
| **G** | Grab the nearest unpinned particle within 24 world units of the view center or the body under the view center, or release the active grab, and do nothing when no target is in reach and no grab is active |
| **B** | Add a body at the view center |
| **C** | Add cloth at the view center |
| **E** | Erase the nearest particle within 24 world units of the view center, including pinned particles, or else the body under the view center, and do nothing when no item is in reach |

The tool shortcut keys act at the view center and record the same events as the pointer tools. They do not change the selected tool.

## Touch

Touch pointers tap and drag the canvas like a mouse. They operate every control, including the tool, camera and toggle buttons, **Pause** and **Reset**. A touch on the canvas does not scroll or zoom the page.
