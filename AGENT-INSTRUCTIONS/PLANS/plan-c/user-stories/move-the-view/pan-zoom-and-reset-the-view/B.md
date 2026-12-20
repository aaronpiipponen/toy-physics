# B: Pan, zoom and reset the view

1. Open the playground at the address given for this run in a desktop browser window. Note the scene and the Camera section.
   Expected: Pan left, Pan right, Pan up, Pan down, Zoom in and Zoom out are present. The hanging cloth sits in the upper left, the round bodies bounce along the bottom, and the tick is climbing.

2. Click Pan left once.
   Expected: the whole scene shifts to the right by about 60 pixels, as the view moves left. The cloth and bodies keep their sizes and keep moving.

3. Click Pan right twice, then Pan up once, then Pan down twice.
   Expected: Pan right shifts the scene left about 60 pixels per click, Pan up shifts it down about 60 pixels, and Pan down shifts it up about 60 pixels. The floor line and every item move together with each click.

4. Click Zoom in twice.
   Expected: each click enlarges the scene about the centre of the canvas by about 25%. Items farther from the centre move outward while the centre point stays put. Keep the view zoomed in for the next steps.

5. Click Zoom out repeatedly about eight times.
   Expected: the scene shrinks at each click until it reaches about half its normal size, and further clicks stop shrinking it. The scene never disappears or jumps.

6. Click Zoom in repeatedly about ten times.
   Expected: the scene grows at each click until it reaches about four times its normal size, and further clicks stop enlarging it.

7. With the view still panned and zoomed, click Add body in the Tools section and click a spot on the canvas.
   Expected: the new round body appears centred exactly on the clicked spot, not offset from it, and falls under gravity.

8. Click Reset in the Scenarios section.
   Expected: the view returns to its default framing, with the cloth in the upper left and the bodies at their normal size falling from the upper left. The opening scene is rebuilt and the Readout shows 3 bodies, 60 particles and 104 constraints, with the tick near zero and climbing again.
