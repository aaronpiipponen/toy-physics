# Report A: change-the-view/pan-and-zoom-the-view

## Steps and results
- Step: Open the playground at phone width
  Result: fail
  Actual: The tester browser opened the page at a 1280x720 viewport, and the available browser tools expose no viewport resize or phone emulation control. All camera checks below were run at 1280x720; the phone-width layout and phone-sized controls could not be verified.
- Step: Pause the running scene to make camera changes easy to compare
  Result: pass
  Actual: One click on Pause changed it to Play. The tick counter stayed at 9687 while using the camera buttons, so camera movement did not resume the simulation.
- Step: Pan left from the baseline view
  Result: pass
  Actual: The whole scene shifted right together by about 80 px: the cloth grid moved from roughly x=117 to x=197 with its size and y unchanged, and all three bodies moved right by the same amount. The camera controls stayed visible.
- Step: Pan right
  Result: pass
  Actual: The whole scene shifted left back to the baseline position. The cloth and all three bodies returned to their original coordinates, and the controls stayed available.
- Step: Pan up
  Result: pass
  Actual: The whole scene shifted down together by about 80 px: the cloth top moved from roughly y=153 to y=232 with its x unchanged, and the bodies moved below the bottom edge. The controls stayed visible.
- Step: Pan down
  Result: pass
  Actual: The whole scene shifted back up to the baseline position, including the cloth and all three bodies. The controls stayed available.
- Step: Zoom in
  Result: pass
  Actual: The whole scene enlarged together to roughly 1.25x around the canvas centre: cloth spacing grew, its right edge moved from about x=375 to x=306, and the bodies moved below the viewport. The cloth left edge also passed off-screen left; the controls stayed visible.
- Step: Zoom out
  Result: pass
  Actual: One Zoom out click returned the view to the baseline. Two further Zoom out clicks after that shrank the whole scene around the canvas centre: the cloth width went from about 258 px to 203 px and then 161 px, the bodies and their spacing shrank with it, and the ground line came into view at about y=655 and then y=606. The controls stayed available.
- Step: Pan while zoomed out
  Result: pass
  Actual: At the smaller zoom level, Pan left shifted the cloth, all three bodies and the ground line right together by about 80 px. The controls stayed visible.

## Improvements
- The user-test browser should offer a phone-width viewport preset (for example 390x844) when a story specifies phone width. This run was fixed at 1280x720 and could not exercise the responsive layout or touch-sized targets.

## What works well
- All four pan buttons and both zoom buttons responded immediately and every time they were used.
- The entire visible scene (cloth particles and constraints, rigid bodies and ground line) moved or scaled as one transform; nothing jumped or lagged independently.
- Pan directions were consistent with moving a camera: Pan left moved scene content right, Pan right moved it left, Pan up moved it down and Pan down moved it up.
- Zoom was centred on the canvas and reversible; zooming in once and out once returned exactly to the starting view.
- Camera controls remained visible and clickable after repeated pan and zoom operations.
