# Report A: use-the-tools/drag-a-body

## Steps and results
- Step: Open the base URL (`http://127.0.0.1:8911/`).
  Result: pass
  Actual: The playground loaded on a canvas with the cloth patch at the upper left and three solid circles in the scene. The HUD read `tick 9 bodies 3 particles 60 constraints 104`, matching the story's cloth patch and three solid circles.

- Step: Use the page at phone width.
  Result: fail (could not be exercised; harness limitation)
  Actual: The visual browser reports a fixed viewport of `1280x720` (desktop width); no viewport-resize or device-emulation action is available. Pressing `Control+Equal` through the key tool changed nothing (locations and layout identical before/after). The story's required phone width could not be reached, so the drag was not judged at a narrow layout.

- Step: Arm the Drag tool (click the `Drag` button in the tool row).
  Result: pass (arming only)
  Actual: The Drag button was present in the top bar and the click landed. The annotated screenshot overlays a box over the button fill, so its active/selected styling could not be read; no other arming feedback is visible on the page.

- Step: Press a solid circle, pull it toward the pointer while holding, then release (the core drag).
  Result: fail (could not be exercised; harness limitation)
  Actual: The browser toolset offers only atomic point click (press+release at one point) and no pointer-hold, pointer-move, or drag action. With Drag armed, a point click at a resting solid circle's centre (`(200,698)`) produced no observable pull; a hold could never be maintained across tool calls. The story's three judgements (body follows the pointer as a pulled live body; held body is marked; releasing ends the pull) could not be observed.

- Step: Release the pointer on a body and check the body survives.
  Result: pass (limited to an immediate release at the same point)
  Actual: After the click on the solid circle with Drag armed, the HUD still showed `bodies 3` and all three circles remained visible in the scene; nothing was removed by the press/release.

- Step: Click Reset and inspect the scene.
  Result: pass
  Actual: The tick counter reset and the scene returned to the initial cloth patch plus three falling circles; the HUD again read `bodies 3 particles 60 constraints 104`.

## Bugs
No product bug was observed. The core drag interaction and phone-width condition were blocked by the test harness (no pointer-hold/drag action, fixed 1280x720 viewport), so the story's main expectations remain unverified rather than failed by the product.

## Improvements
- Harness: provide a pointer-down / pointer-move / pointer-up (drag) browser action and a phone-width viewport option (for example 390 CSS px wide) so this story can be exercised as written.
- Story: name a concrete phone width (for example 390 px) so "at phone width" is reproducible.
- Top bar layout shifts as the tick digits grow: the `Drag` button's x moved from 466 to 475 between `tick 9` and `tick 3552`. That crowding will be more pronounced at phone width and is worth a look when a narrow viewport can be tested.
- The Drag button's armed state could not be distinguished in the annotated screenshot; a distinct visual/pressed state that survives the annotation overlay would make the tool mode easier to confirm.

## What works well
- The page loads cleanly at the base URL and the initial scene matches the story: a cloth patch and three solid circles, with HUD counts of 3 bodies, 60 particles and 104 constraints.
- The Drag button is present in the tool row and responds to clicks.
- With Drag armed, a press and immediate release on a solid circle did not remove the body: the body count stayed at 3 and the circle remained drawn.
- Reset restores the initial scene and entity counts.
