# Interaction controls

This page describes the tools, camera controls, toggles, keyboard shortcuts and touch input of the playground.

## Tools

Select a tool button, then use the canvas. Select the active tool button again to clear the tool.

**Drag** pulls a pressed particle or body toward the pointer and marks the grabbed target. A grabbed body wakes.

**Add body** adds a circle body at the pointer.

**Add cloth** adds a cloth patch pinned along its top row at the pointer.

**Erase** removes the nearest particle within 24 pixels of the pointer, including pinned particles, or else the body under the pointer. Erase releases a grab on the erased item and wakes every body.

## Camera

**Pan left**, **Pan right**, **Pan up** and **Pan down** shift the view by 60 CSS pixels. **Zoom in** and **Zoom out** scale the view by 1.25 about the canvas center between zoom 0.5 and zoom 4.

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
| **G** | Grab the nearest target at the view center or release the active grab |
| **B** | Add a body at the view center |
| **C** | Add cloth at the view center |
| **E** | Erase the nearest item at the view center |

The tool shortcut keys act at the view center and record the same events as the pointer tools. They do not change the selected tool.

## Touch

Touch pointers tap and drag the canvas like a mouse. They operate the tool, camera and toggle buttons. A touch on the canvas does not scroll or zoom the page.
