# Report B: opening-scene/three-circles-fall-and-rest

## Steps and results
- Step: Open the playground page at about 1280x720/800 and inspect the canvas at the start of the scene (Reset while paused, tick 0).
  Result: fail
  Actual: Three solid pale circles of different sizes appear in the upper part of the canvas, ordered left to right medium (~r 17, center ~201,174), small (~r 13, center ~320,134), largest (~r 23, center ~421,213). However they are not all to the right of the cloth patch (cloth spans ~x 117-373, y 156-298): the medium circle is drawn on top of the cloth's upper-left area, and the small circle sits above the cloth's right half; only the largest circle is to the right of the cloth.

- Step: Watch the circles fall for a few seconds (sampled with Play/Pause at ticks 44, 96, 132, 184, 270, 354, 524).
  Result: pass
  Actual: All three fall downward from tick 0 (centers ~174/134/213 at tick 0, ~231/193/273 at tick 44, ~462/423/503 at tick 96, near the bottom ~694/682/672 at tick 132). They bounce: first rebound peaks around tick 184 at centers ~573/574/576, roughly 120-130 px above rest; a second, much smaller rebound around tick 270 (right ~671, left ~685, middle back on the floor); a still smaller one around tick 354 (~10 px above rest). By about tick 450-524 all three are settled motionless resting on the flat floor line at the bottom of the canvas (visible as a horizontal line across the canvas after Pan down, with the circles resting on it).

- Step: Look at the canvas again after they settle.
  Result: pass
  Actual: At tick 524 (paused) and after running to tick 954, all three circles are still visible on the floor, round and solid pale fills, at three distinct left-to-right positions (~x 200, 319, 420), none rolled off the sides or left the canvas. Their x positions stay essentially constant through the fall and bounces (~200, 319, 421).

- Step: Count the circles on the canvas.
  Result: pass
  Actual: Exactly three circles are drawn, and the readout at the top shows "bodies 3" (also "particles 60 constraints 104").

## Bugs
### Circles start partly over and above the cloth instead of to its right
- Steps: Open http://127.0.0.1:8912/, pause, click Reset to view tick 0, and look at the canvas.
- Expected: Three circles in the upper part of the canvas, to the right of the cloth patches.
- Actual: The cloth patch occupies ~x 117-373, y 156-298. The medium circle is centered ~ (201,174) and is drawn on top of the cloth's upper-left area; the small circle ~ (320,134) is directly above the cloth's right half; only the largest circle ~ (421,213) is to the right of the cloth.

## Improvements
- The floor line sits flush with the very bottom edge of the canvas, so in the default view the line is not visible (it only becomes visible after clicking Pan down). Leaving a small margin below the floor line would make the floor clearly visible without panning and keep the resting circles clear of the bottom edge.

## What works well
- Three solid pale circles of three clearly different sizes, ordered medium, smaller, largest from left to right as the story describes.
- All three drop, bounce multiple times with visibly decreasing bounce height, and come to rest on the flat floor line; sampling with Pause showed the decay clearly (~120-130 px first rebound, ~26 px second, ~10 px later).
- After settling, all three remain visible, round, solid, at three distinct left-to-right positions and well inside the canvas.
- Bodies counter reads 3, matching the three circles drawn.
- Pause/Play and Reset behave as expected: Reset returns to tick 0 with the opening arrangement, and Pan down reveals the drawn floor line.
