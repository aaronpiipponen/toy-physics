# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/opening-scene-at-phone-width | fail | fail |
| opening-scene/read-moving-counters | pass | pass |
| opening-scene/see-both-cloth-patches | fail | pass |
| opening-scene/watch-soft-body-and-rope-swing | pass | fail |

## Problems

### P1 Rightmost cloth column is off-canvas on 360-375px-wide phones
- Story: opening-scene/opening-scene-at-phone-width (A)
- Steps: Open the page at a phone CSS width of 360px (e.g. a 360px-wide Android viewport) or narrower and look at the opening scene, checking where the pinned rightmost cloth column lands relative to the canvas.
- Expected: Both cloth patches are fully visible at phone width with nothing lost or cut off.
- Actual: In a canvas narrower than ~375px the pinned rightmost column (x=372 from the fixed opening layout: patches start at x=120 with 10 columns at 28 spacing) is outside the canvas and is never clamped, so that column of both cloth patches is invisible; the unpinned right-hand particles are clamped onto the right wall and pile up along the edge. At 375px the rightmost pinned dots sit on or over the edge. Determined from the served files (the browser viewport could not be narrowed below 1280x720).
- Kind: non-interactive
- Status: candidate

### P2 Wind-blown cloth bottom-right corner is clamped flat against the right edge at 390px phone width
- Story: opening-scene/opening-scene-at-phone-width (A)
- Steps: Open the page at a typical 390px-wide phone viewport and let the wind blow the hanging items right.
- Expected: The opening scene keeps the cloth's wind-blown shape fully inside the canvas.
- Actual: In a 390px-wide canvas the bottom rows' rightmost particles exceed 390 and are clamped to x=390, flattening the bottom-right corner of both patches against the right wall (edge dots half cut off) instead of keeping the leaned shape. Determined from the served code and the desktop measurement (top row x=120..372, bottom row x=163..417 at 1280px width); the viewport could not be narrowed to observe it directly.
- Kind: non-interactive
- Status: candidate

### P3 Second cloth patch hangs directly below the first instead of side by side to its right
- Story: opening-scene/see-both-cloth-patches (A)
- Steps: Open `http://127.0.0.1:8911/`, wait for the scene to draw, and compare the positions of the two cloth patches.
- Expected: Two separate cloth patches hang side by side at different heights, with the right-hand patch lower than the left-hand one.
- Actual: Both patches span the same horizontal range (roughly x=118 to x=417 px). The lower patch sits directly beneath the upper one, with its top row around y=353 px versus y=112 px for the upper patch, so there is no right-hand patch.
- Kind: non-interactive
- Status: candidate

### P4 Soft body renders as a straight chain instead of a closed ring
- Story: opening-scene/watch-soft-body-and-rope-swing (B)
- Steps: Open `http://127.0.0.1:8911/` and look at the lower part of the canvas, to the left of centre, around x=330, y=520-571.
- Expected: A closed ring of particles joined by constraint lines, pinned at its topmost particle, hanging below it and staying closed as it moves.
- Actual: A single slanted line of particles joined end to end; no loop or closed shape is visible on the canvas.
- Kind: non-interactive
- Status: candidate

### P5 Wind-blown soft body and rope do not swing or sway
- Story: opening-scene/watch-soft-body-and-rope-swing (B)
- Steps: Open the playground and take screenshots over time (ticks 522, 1049, 2432), including after Pause then Play.
- Expected: The soft body and rope keep swinging and swaying toward the right and back; after Play both continue swinging toward the right in the wind.
- Actual: Both objects (and the cloth patches and circles) stay in exactly the same static pose across about 30 seconds of running ticks; the tick counter advances but nothing moves. Pause and Play hold and resume the tick counter without any change in pose or motion.
- Kind: ui-interactive
- Status: candidate
