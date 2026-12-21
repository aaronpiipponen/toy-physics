# Report B: use-the-tools/drag-a-body

## Steps and results
- Step 1: Set the browser viewport to a phone size (~390x844) and open the playground page at the configured address (http://127.0.0.1:8911/).
  Result: fail (partially verified; viewport step blocked)
  Actual: The tester browser exposes no viewport-resize tool, so the page loaded at the fixed 1280x720 viewport instead of 390x844. At that viewport the page loaded with no visible error (title "Physics playground"). The readout showed "tick 967 bodies 3 particles 60 constraints 104". The tool buttons (Drag, Add body, Add cloth, Erase, Pause, Trails) and toggles (Collision shapes, Stats, Reset, Pan left/right/up/down, Zoom in/out) appeared above a canvas filling the remaining page. The cloth patch and three solid filled white circles were visible, and the scene was animating: the tick advanced across screenshots (967 -> 3252 -> 8531) and the circles settled onto a floor line.
- Step 2: Wait for the circles to settle near the bottom, then click the Drag button.
  Result: pass
  Actual: After the circles settled on the floor line, clicking the "Drag" button succeeded with no error and the scene kept running (tick kept advancing). The element list and screenshot do not expose whether the Drag button entered a selected state, so selection could not be visually confirmed.
- Step 3: Press and hold on a solid circle, then move the pointer slowly toward open canvas.
  Result: fail (blocked by tooling)
  Actual: The tester browser has no press-and-hold / pointer-move / pointer-release gesture tool. A point click on the canvas is rejected: `tester_browser_click` requires a valid element `ref`, and passing `ref` of a valid element plus canvas `x,y` clicks that element instead of the point (verified by clicking e15 with x=199,y=699: this operated Zoom out, changing the view, not the canvas). The canvas is not an interactive element ref. So the press-and-hold drag could not be attempted.
- Step 4: Hold the pointer still in open canvas.
  Result: fail (blocked by tooling; same reason as Step 3)
  Actual: Could not hold a pointer down at a canvas position; no gesture tool exists.
- Step 5: Release the pointer.
  Result: fail (blocked by tooling; same reason as Step 3)
  Actual: Could not perform a held-pointer release on the canvas.
- Step 6: With Drag selected, press and release on an empty part of the canvas.
  Result: fail (blocked by tooling; same reason as Step 3)
  Actual: Canvas point clicks are rejected; no canvas pointer action could be performed.

## Configuration gaps and ambiguities
- No viewport-setting capability in the tester browser tools: the viewport stayed at 1280x720, so the phone-width (390x844) layout and whether the controls/canvas fit at that size could not be verified.
- No pointer-drag gesture support (down, move, hold, up) and canvas point clicking is unusable: `tester_browser_click` requires an element `ref` and, when a valid `ref` is supplied with `x,y`, clicks the element rather than the point. This blocks all canvas interaction steps of this story.
- The interactive element list and screenshot do not expose a pressed/selected state for the Drag tool button, so its activation could not be confirmed even though the click itself was accepted.

## What works well
- The page loads cleanly from http://127.0.0.1:8911/ with no visible error.
- The readout (tick, bodies, particles, constraints), tool buttons and display toggles render above a canvas that fills the remaining page.
- The cloth patch and three solid filled circles are visible; the scene animates continuously and the circles settle on the floor.
- The wired controls respond to clicks: Drag accepted its click without error, and Zoom out measurably changed the view.
