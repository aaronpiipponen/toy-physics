# Report A: opening-scene/opening-scene-at-phone-width

## Steps and results

- Step: Open http://127.0.0.1:8911/ in the tester browser.
  Result: pass
  Actual: The page loads. The visual browser reports viewport 1280x720 (desktop, not phone width). Only Pause and Reset are interactive elements.

- Step: Check that the opening scene's items are present and visible on the canvas.
  Result: pass
  Actual: Both cloth patches (pinned top rows, 10x6 grids), the soft-body particle loop, the rope and the three white falling circles are all visible, and the counters "tick N bodies 3 particles 134 constraints 221" sit above the canvas. The falling circles end resting on the floor line, fully inside the canvas at this viewport (no scroll, document height 720).

- Step: Check that wind blows the hanging items to the right.
  Result: pass
  Actual: After load, both cloth patches hang to the right of their pinned top rows (measured from screenshots: top row x 120..372, bottom row x 163..417 on screen), and the rope and soft-body loop both hang down-and-right. The items visibly swing right during the first seconds; by tick 543 (~4.5 s) they are already at that leaned pose and afterwards are nearly still (tick 630, 863, 1163 screenshots are pixel-similar, only ~1-3 px further creep).

- Step: Check that the readout counters show readable numbers that advance.
  Result: pass
  Actual: Readable at all times (tabular digits); tick advanced 543 -> 863 -> 1163 -> 6097 -> 20297 over the session; bodies stayed 3, particles 134, constraints 221.

- Step: Click Pause, then Play.
  Result: pass
  Actual: Pause freezes tick at 543 (two screenshots taken seconds apart both show 543) and the button label becomes Play; Play resumes advancement. One first click attempt on Pause did not land (tool timeout) while the Pause button's reported x had shifted 475 -> 493; a second click at the new position worked.

- Step: Click Reset.
  Result: pass
  Actual: The world rebuilds from the seed: items return to the initial straight-hanging pose and the tick restarts near 0 (observed 566 shortly after the click); HUD button positions return to their initial x values.

- Step: Narrow the browser to phone width and judge the scene there.
  Result: fail (could not be performed)
  Actual: The visual browser stayed at viewport 1280x720. The available browser tools expose no viewport resize or device-emulation control; pressing Control+Equal through the key tool did not change the layout. The phone-width rendering could therefore not be observed directly. This is recorded as an ambiguity: the story's whole check depends on a phone viewport, and the run's visual browser offers only 1280x720. I continued by inspecting the page's own served resources (same-origin style.css and js/*.js fetched through the browser) to judge how the opening scene sizes at phone width.

- Step: Check whether the opening scene fits narrow widths, from the served layout and scene code.
  Result: fail
  Actual: style.css is fluid (HUD wraps, `.stage { flex: 1 }`, `#scene { width: 100%; height: 100% }`), and js/main.js sets the canvas backing store to the canvas element's box (so canvas width == CSS viewport width) and passes it to `createWorld(SEED, canvas.width, canvas.height)`. But js/world.js places the scene at fixed world coordinates and js/render.js draws them unscaled: both cloth patches start at x=120 with 10 columns spaced 28 (pinned top-right particle at x=372) and the third falling circle starts at x=420. At a 390px-wide phone the pinned top rows fit, but the wind leans the unpinned cloth rows ~43px right (as measured at 1280) so their bottom-right corners hit `world.width` and are clamped there by `collideParticles` (particles are only clamped to x <= world.width, never scaled). At 360px (common Android width) the pinned top-right particle at x=372 is off-canvas from the start and pinned particles are skipped by the wall clamp, so the rightmost column of both cloth patches is lost.

## Bugs

### Rightmost cloth column is off-canvas on 360-375px-wide phones
- Steps: Load the page at a phone CSS width of 360px (e.g. a 360px-wide Android viewport) or narrower and look at the opening scene. Determined from the served files because the browser viewport could not be narrowed: js/world.js `createOpeningState` starts both cloth patches at x=120 with 10 columns at 28 spacing (`makeClothPatch(world, { x: 120, y: ... }, 10, 6, 28)`), putting the pinned top-right column at x=372; js/main.js sets `world.width` to the canvas width; js/render.js draws world coordinates with no scaling; js/world.js `collideParticles` skips pinned particles.
- Expected: Both cloth patches are fully visible at phone width with nothing lost or cut off.
- Actual: In a canvas narrower than ~375px the pinned rightmost column (x=372) is outside the canvas and never clamped, so that column of both cloth patches is invisible; the unpinned right-hand particles are clamped onto the wall and pile up along the right edge. At 375px the rightmost pinned dots sit on/over the edge.

### Wind-blown cloth bottom-right corner is clamped flat against the right edge at 390px phone width
- Steps: Load the page at a typical 390px-wide phone viewport and let the wind blow the hanging items right. Determined from served code and the desktop measurement: cloth top row spans x=120..372, bottom row leans to x=163..417 at 1280px width; js/world.js clamps every unpinned particle to x <= world.width.
- Expected: The opened scene keeps the cloth's wind-blown shape fully inside the canvas.
- Actual: In a 390px-wide canvas the bottom rows' rightmost particles exceed 390 and are clamped to x=390, flattening the bottom-right corner of both patches against the right wall (edge dots half cut off) instead of keeping the leaned shape.

## Improvements
- The Pause and Reset buttons shift horizontally whenever the tick counter gains a digit (Pause x: 475 at 3 digits -> 484 at 4 digits -> 493 at 5 digits; Reset shifts 10px left when the Pause label becomes the narrower "Play"). The first Pause click attempt timed out while the button was moving; reserving width for the readout or fixing the buttons' position would remove the jitter and missed clicks.
- At 1280px the opening scene hugs only the left ~420px of the canvas; the right two-thirds is empty. Basing the scene layout (or a scale factor) on canvas width instead of fixed x coordinates would both use the space better and fix the narrow-phone clipping.
- The soft body is drawn as a small loop of the same purple particle dots as the rope, so in the opening scene it reads like a second tiny rope. A distinct fill or outline for the soft body would make it recognisable as the soft body.
- The hanging items reach their leaned pose within ~4 s and then sit almost still (heavy damping); if "moving" is meant to be continuously visible, slightly lighter damping or a gusting wind would keep them visibly swaying.
- The readout text is not exposed by the page-text snapshot (the body reports "no text" even though the counters render); only the screenshot shows them. A tooling/accessibility observation.

## What works well
- At the available viewport the complete opening scene is there and visible: both cloth patches, the soft body, the rope, the three falling circles, and the counters above them.
- Wind clearly blows every hanging item to the right.
- Counters are readable, use tabular numerals, advance with the simulation, and show the expected 3 bodies / 134 particles / 221 constraints.
- Pause freezes the tick and relabels to Play; Play resumes; Reset restores the seeded initial pose and restarts the tick.
- The page layout CSS is already fluid (wrapping HUD, canvas filling the stage), js/main.js sizes the canvas from its bounding box, and world walls/soft-body spawn already follow canvas width — so at 390-412px widths the scene items stay on-canvas apart from the wind-lean clamp described above.
