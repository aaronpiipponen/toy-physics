# User test: plan-a

## Coverage
| Story | A | B |
|---|---|---|
| opening-scene/cloth-patches-drape | fail | fail |
| opening-scene/counters-move | pass | fail |
| opening-scene/phone-width-opening-scene | fail | fail |
| opening-scene/soft-body-and-rope-swing | fail | fail |
| opening-scene/three-circles-fall-and-rest | pass | fail |

## Problems
### P1 Second cloth patch is missing from the opening scene
- Story: opening-scene/cloth-patches-drape (A, B)
- Steps: Open http://127.0.0.1:8912/ (viewport 1280x720), click Pause then Reset to tick 0, and inspect the upper-left canvas and during play.
- Expected: Two separate cloth patches hang from pinned top rows near the upper left: a larger upper patch and a smaller lower patch hanging well below it with a clear gap.
- Actual: Only one 10x6 cloth grid is visible at the upper left; the readout reports particles 60 and constraints 104, exactly one patch's worth, and nothing hangs below it. (Also reported in counters-move B, phone-width-opening-scene A and B.)
- Kind: ui-interactive
- Status: candidate

### P2 Cloth patch does not drape or sway under gravity or the breeze
- Story: opening-scene/cloth-patches-drape (A, B)
- Steps: Open http://127.0.0.1:8912/, Reset to tick 0, Play, and compare the cloth patch at sampled ticks (e.g. 0, 478, 1045, 2160, 2208).
- Expected: The patch hangs from its pinned top row, bends right in the breeze, rows below swing and drape, and settles leaning slightly right while remaining a connected mesh.
- Actual: The patch remains an identical upright rectangle at every sampled tick (0, 478, 1045, 2160, 2208) with no visible vertex movement; only the white circles fall. Report B of soft-body-and-rope-swing likewise reports the grid unchanged and the circles falling straight down with no rightward drift. Report A of soft-body-and-rope-swing, by contrast, reports the cloth visibly sways in the breeze.
- Kind: ui-interactive
- Status: candidate

### P3 Soft-body ring and hanging rope are missing from the opening scene
- Story: opening-scene/soft-body-and-rope-swing (A, B)
- Steps: Open http://127.0.0.1:8912/, pause and Reset to tick 0; zoom out and pan across the whole scene; Play and watch roughly 1100-4200 ticks.
- Expected: A free soft-body ring (a closed loop of connected purple dots with thin light lines) sits in the middle-right of the canvas and a rope hangs from a single pinned top dot farther right, both visible and pushed by the same left-to-right breeze.
- Actual: No ring and no rope appear at any zoom level, pan position or sampled tick; the canvas holds only one cloth grid and three white circles (plus a ground line when zoomed out). The HUD stays at bodies 3, particles 60, constraints 104, fully consumed by the cloth. (Also reported in phone-width-opening-scene A and B, counters-move B, and cloth-patches-drape B.)
- Kind: ui-interactive
- Status: candidate

### P4 Opening-scene readout counts do not match the expected scene
- Story: opening-scene/counters-move (B)
- Steps: Open http://127.0.0.1:8912/ (viewport 1280x720), read the top readout, watch it over several seconds, and compare the counts with the canvas.
- Expected: particles reads 125 and constraints reads 195, matching two cloth patches, a soft-body ring, a rope and three circles.
- Actual: particles reads 60 and constraints reads 104 throughout, matching only the single visible 10x6 cloth patch; bodies 3 matches the three circles. tick advances steadily. (Also noted in phone-width-opening-scene B.)
- Kind: non-interactive
- Status: candidate

### P5 Cloth patch dots are not purple
- Story: opening-scene/cloth-patches-drape (B)
- Steps: Open http://127.0.0.1:8912/ and inspect the patch dots and lines.
- Expected: A grid of small purple dots joined by thin light lines.
- Actual: Dots are green/cyan (orange on the pinned top row) with light-blue lines.
- Kind: ui-interactive
- Status: candidate

### P6 Scene objects are clipped at the bottom edge of the viewport
- Story: opening-scene/phone-width-opening-scene (A, B)
- Steps: Open http://127.0.0.1:8912/ (viewport 1280x720), press Play and watch roughly 478 ticks; also inspect the settled scene.
- Expected: The entire opening scene remains visible and animating within the canvas, with resting bodies fully inside it.
- Actual: The three circles fall below the bottom edge of the canvas and are clipped by the 720px viewport, no longer fully visible. Report B of cloth-patches-drape also reports the resting circles clipped at the bottom. Report A and report B of three-circles-fall-and-rest, by contrast, report the circles fully drawn/inside the canvas, so this observation differs between testers.
- Kind: ui-interactive
- Status: candidate

### P7 Three circles start overlapping the cloth patch instead of to its right and pass through it
- Story: opening-scene/three-circles-fall-and-rest (B)
- Steps: Open http://127.0.0.1:8912/, pause, click Reset to tick 0, and look at the canvas; then let the scene play.
- Expected: Three circles in the upper part of the canvas, to the right of the cloth patches.
- Actual: The medium circle (centre ~201,174) is drawn over the cloth's upper-left area and the small circle (~320,134) sits directly above the cloth's right half; only the largest (~421,213) is to the right of the cloth. Report B of cloth-patches-drape also reports the circles overlapping the patch at tick 0 and falling straight through it while the cloth never reacts.
- Kind: ui-interactive
- Status: candidate

### P8 Phone-width opening scene could not be tested
- Story: opening-scene/phone-width-opening-scene (A, B)
- Steps: Attempt to open http://127.0.0.1:8912/ in a phone-sized viewport (~390x844).
- Expected: The page can be tested at phone width so fit, readout readability and whole-scene visibility at phone width can be checked.
- Actual: Both testers' visual browsers are fixed at 1280x720 with no resize, device-emulation or viewport control available, so the phone-width checks could not be performed; only desktop behaviour was observed.
- Kind: non-interactive
- Status: candidate

### P9 Controls shift horizontally as the tick counter gains digits
- Story: opening-scene/counters-move (A)
- Steps: Open http://127.0.0.1:8912/ and watch the top row while the tick advances from 3 to 5 digits and the Pause/Play label changes.
- Expected: The Drag, Pause/Play and Reset buttons stay at fixed positions and sizes while counters update.
- Actual: Drag/Pause moved from x=466 at a 3-digit tick (533) to x=475 at a 4-digit tick (1505) and again by ~9 px at 5 digits; report B of soft-body-and-rope-swing also saw Pause move from x=901 at tick 0 to x=910 at tick 2198.
- Kind: non-interactive
- Status: candidate
