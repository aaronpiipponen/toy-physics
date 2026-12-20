# Report B: layout/judge-desktop-presentation

## Steps and results

- Step 1: Open the playground at http://127.0.0.1:8912/ in a browser window about 960x540 pixels.
  Result: partial (viewport limitation)
  Actual: The tester's browser context is fixed at 1280x720 and the available tools offer no way to resize the viewport, so the 960x540 window the story asks for could not be exercised. At 1280x720 the page fills the window with no scrollbars (document scroll 0 of 720, viewport 1280x720). The control panel occupies the left ~305px and the canvas occupies the much larger area to its right. The panel has its own darker surface color, visibly distinct from the canvas background. Behavior at 960x540 is unverified.

- Step 2: Read the control panel from top to bottom.
  Result: pass (with an empty-section observation recorded under Bugs)
  Actual: Sections appear in the order Readout, Tools, Toggles, Scenarios, Camera. Each heading ("Readout", "Tools", "Toggles", "Scenarios", "Camera") is short and fits on one line. Sections are separated by vertical spacing and a thin horizontal divider line. Pause sits under Toggles and Reset sits under Scenarios. Tools and Camera have no content beneath them, and Scenarios holds only Reset.

- Step 3: Read the Readout section closely.
  Result: pass
  Actual: tick, step, fps, bodies, particles and constraints are listed on separate lines. Each line shows a muted label followed by a brighter value, at a readable size (~13px). Values change (e.g. tick 778 → 1821 → 3132, step 0.02/0.03/0.65, fps 50/60) but stay on their lines and do not shift or jitter the surrounding lines.

- Step 4: Look at the canvas scene.
  Result: fail
  Actual: The canvas background is dark (#1e2028-ish). The cloth patch is drawn as a lavender grid with lavender square nodes; the constraint lines and the particle nodes are the same lavender color, so particles and constraints cannot be told apart by color. The three circles (bodies) are white/cream, distinct from the background and the cloth. No floor is visible anywhere in the viewport. The circles sit at the very bottom and are partially cut off by the bottom edge of the viewport. Nothing in the scene is drawn over the control panel.

- Step 5: Look at the whole page as a finished product.
  Result: fail
  Actual: Pause and Reset share the same button styling (full panel-width, 282x40, same background/radius), are comfortably tall with readable centered labels, and are clearly spaced (about 48px apart). Pause shows a purple active styling when toggled to Play. However, the Tools section is empty, the Camera section is empty, and the Scenarios section contains only the Reset button. These empty-looking sections make the panel look unfinished.

## Bugs

### Empty Tools, Scenarios and Camera sections
- Steps: Open http://127.0.0.1:8912/ and read the control panel top to bottom.
- Expected: The Tools, Scenarios and Camera sections present their controls (the story expects sections to look finished, with no empty-looking sections).
- Actual: Tools has only its heading and a divider below it; Camera has only its heading; Scenarios has only the Reset button. Nothing else is rendered in those sections.

### Particles and constraint lines share the same color
- Steps: Look at the cloth patch in the canvas.
- Expected: Bodies, particles and constraints each have a distinct color, easy to tell apart from the background and from one another.
- Actual: The cloth's particle nodes and its constraint lines are both the same lavender color, so particles and constraints are not distinguishable from one another by color.

### Circles cut off at the bottom edge; no floor visible
- Steps: Look at the bottom of the canvas scene at 1280x720.
- Expected: The scene reads clearly at a glance with the dark background distinct from the floor, and no cut-off edges.
- Actual: No floor line is visible in the canvas, and the three bodies at the bottom are clipped by the bottom edge of the viewport. This is at 1280x720; at the story's 960x540 it is likely at least as bad (unverified).

## Improvements

- Populate or hide the empty Tools and Camera sections, and populate Scenarios beyond Reset, so the panel reads as complete.
- Give constraint lines a different color from the particle nodes, or otherwise visually separate them.
- Ensure the scene (floor and bodies) fits inside the canvas at small window sizes so nothing is clipped.

## What works well

- No scrollbars at the tested viewport; the layout cleanly splits panel (left) and canvas (right).
- Panel surface color is subtly darker than the canvas and clearly separates the panel from the scene.
- Section order, headings, spacing and divider lines match the story (Readout, Tools, Toggles, Scenarios, Camera).
- Readout labels/values hierarchy is clear and the live values update without shifting the layout.
- Pause and Reset share consistent, comfortably sized button styling with readable labels.
- Nothing in the canvas draws over the control panel.
