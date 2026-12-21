# Report A: opening-scene/view-rope-swing

## Steps and results
- Step: Load the page and inspect the opening scene. Reset while paused to freeze the opening frame.
  Result: pass
  Actual: The rope is drawn on the dark canvas as a vertical chain of dots joined by thin line segments, with its top endpoint at about (108, 491) and its free lower end at about (108, 563). A separate loop of dots is also visible to the left.
- Step: Run the scene and compare the rope's top endpoint, free end and links over time.
  Result: fail
  Actual: The top endpoint stayed fixed at about (108, 491), while the rope initially moved into a left-leaning pose of roughly 11 degrees, placing the free lower end at about (93, 566). From tick 468 through tick 4140 (about 60 seconds of simulated time), the rope remained in essentially this same pose. Its free end did not visibly swing or continue to move, and the chain stayed continuously joined by its segments with no gaps. Samples were taken at ticks 468, 518, 806, 974, 1176, 1286, 1364, 1550, 3914 and 4140.

## Bugs
### Rope leans once and then stands still instead of swinging in the wind
- Steps: Reset the page, let the opening scene run, and compare the rope's pose at tick 468 with its pose at later ticks (for example 974, 1550 and 4140).
- Expected: The rope swings in the wind, with its free lower end visibly moving over time while the chain remains connected.
- Actual: After shifting once from vertical into a left-leaning pose by tick 468, the rope remains effectively motionless for the rest of the observed run (tick 468 through tick 4140); the free lower end stays at about (93, 566) and the chain shape does not change beyond roughly 1 px.

## Improvements
- Make the wind visibly vary or keep a light residual sway in the rope so the opening scene shows ongoing swinging rather than a one-time deflection into a static pose.
- Consider giving the held top endpoint a visible anchor or support, since the rope appears suspended from an empty point in mid-air.

## What works well
- The rope is clearly drawn on the canvas as a chain of dots connected by line segments.
- Its top endpoint remains held at the same position throughout the run.
- The chain stays connected and evenly linked throughout the observed motion and resting state.
- Reset restores the initial vertical hanging rope correctly.
