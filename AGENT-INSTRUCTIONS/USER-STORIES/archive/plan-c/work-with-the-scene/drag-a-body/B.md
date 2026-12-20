# B: Drag a body

1. Open the playground at the address given for this run in a desktop browser window and look at the scene and the Tools section.
   Expected: Drag, Add body, Add cloth and Erase are present. The scene shows the hanging cloth patch of dots in the upper left and three round bodies that fall and bounce along the bottom. The tick counter is climbing.

2. Click Drag.
   Expected: the click is accepted and the next press on the canvas uses the Drag tool.

3. Press and hold on one of the round bodies, then move the pointer slowly across the canvas to another spot while holding.
   Expected: a contrasting ring appears around the body as soon as it is pressed. As the pointer moves, the body is pulled toward the pointer, following it smoothly with a slight lag rather than snapping instantly. It stays a round live body and the ring stays around it while held. The simulation keeps running and the tick keeps climbing.

4. While still holding, move the pointer up and down and in a small circle.
   Expected: the body keeps following the pointer in each direction, still ringed and still a round body.

5. Release the pointer.
   Expected: the ring disappears. The body stops following the pointer and carries on as a free body, falling and bouncing on the floor.

6. Press on a blank part of the canvas away from all bodies and cloth, and drag the pointer a little.
   Expected: nothing is grabbed and no ring appears. The scene is unchanged apart from its normal motion.

7. Click Drag once more to clear the tool, then press on a round body and move the pointer.
   Expected: the body is not grabbed, no ring appears, and the body keeps falling and bouncing as usual.
