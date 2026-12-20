# Report B: opening-scene/view-cloth-patches

## Steps and results
- Step 1: Open http://127.0.0.1:8912/
  Result: pass
  Actual: Page loads at "Physics playground" with the control bar at the top (tick readout, Pause and Reset buttons) and a large dark canvas below. No error message and no empty page.

- Step 2: Look at the upper-left area of the canvas
  Result: pass
  Actual: A cloth patch is visible: a rectangular 8x6 grid of dots joined by thin lines. Its top row has larger pinned dots held in place at y≈114, and the lower rows hang down and lean to the left (bottom row shifted left by about 27 px).

- Step 3: Look below that patch in the left half of the canvas
  Result: pass
  Actual: A second cloth patch is visible around y≈309–446, separate from the first with a clear vertical gap (≈63 px between the first patch's bottom row at y≈245 and the second patch's top row at y≈309). It has the same 8x6 grid form, its top row is pinned, and its lower rows also lean left.

- Step 4: Watch both cloth patches for about five seconds without touching the controls
  Result: fail
  Actual: Both patches remain on screen and keep their grid shape and stay intact, with no collapse, tearing, flicker or disappearance. However, neither patch sways or moves at all: screenshots taken at tick 449, tick 891, tick 1789 and tick 3273 (roughly 47 seconds apart in total, while the tick counter kept advancing) show the same pixel-level geometry for both patches — the loose lower rows hold a fixed left lean and never oscillate or drift. The pinned ropes at bottom-left and the three resting balls were likewise motionless, so the whole canvas appears static even though time is advancing.

- Step 5: Check the rest of the canvas
  Result: pass
  Actual: The two patches do not overlap each other. Both are fully inside the canvas: the top patch spans roughly x≈85–375, y≈112–246 and the lower patch roughly x≈85–372, y≈307–447, well clear of the left edge, the top control bar and the bottom edge at a 1280x720 window.

## Bugs
### Cloth patches do not sway in the wind
- Steps: Open http://127.0.0.1:8912/ and let the simulation run without touching the controls; compare the patch geometry at ticks 449, 891, 1789 and 3273.
- Expected: The loose lower rows move gently with the wind, so the patches visibly sway while staying intact (story step 4 and pass condition).
- Actual: Both patches keep a fixed leftward lean and show no visible motion at all across ~47 s of simulation. The canvas is effectively static even though the tick counter advances (449 → 891 → 1789 → 3273).

## What works well
- The page loads cleanly every time, with the control bar at the top and the dark canvas below, no errors.
- Two clearly separate cloth patches render as grids of dots joined by thin lines in the upper-left and left-middle of the canvas, each with a pinned top row and lower rows leaning left.
- Both patches stay intact and keep their exact grid shape over the entire observation period, with no collapse, tearing, flicker or disappearance, and neither is clipped by the canvas edge or overlaps the other.
