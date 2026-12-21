# Report A: use-the-tools/add-cloth-and-erase-a-particle

## Steps and results
- Step: Open the playground at phone width.
  Result: not verified
  Actual: The page loaded at `http://127.0.0.1:8911/` in the configured 1280x720 browser context. No viewport-resize tool is available, so the phone-width layout itself could not be exercised. The initial readout showed `tick 600`, `bodies 3`, `particles 60`, `constraints 104`.

- Step: Select "Add cloth" and click open canvas at about (600, 300).
  Result: pass
  Actual: A small 4x3 cloth grid appeared centered on the click point. Its top row had 4 orange pinned dots, its lower 8 dots were cyan, and 17 connecting lines were drawn. The readout changed from `particles 60` / `constraints 104` to `particles 72` / `constraints 121` (+12 particles, +17 constraints); `bodies` stayed 3.

- Step: Watch the new patch hang and move from its fixed top row.
  Result: pass
  Actual: The orange top row stayed fixed while the lower rows hung beneath it. The patch was settled at first, then after the erasure below, the remaining cloth visibly moved/sagged into a new shape while all four top-row dots stayed anchored.

- Step: Select "Erase" and click the interior cloth particle at about (640, 320).
  Result: pass
  Actual: That dot and its four attached lines (left, right, up and down) disappeared. The readout changed from `particles 72` / `constraints 121` to `particles 71` / `constraints 117` (-1 particle, -4 constraints); `bodies` stayed 3. The remaining cloth re-formed into a sagging shape still held by its fixed top row.

## Ambiguities
- The story specifies phone width, but the available browser ran at a fixed 1280x720 viewport with no resize control. Tool behavior was verified in open canvas at desktop width; phone-width layout and hit targets remain unverified.

## What works well
- "Add cloth" creates the expected connected 4x3 grid at the pointer with 12 particles and 17 constraints.
- Top-row particles are visually distinct as fixed pins, and the rest of the cloth hangs and moves from them.
- "Erase" removes the targeted interior particle and exactly its four attached lines, with immediate, accurate readout updates.
- The canvas clearly shows the erased gap and the changed cloth shape.

## Bugs
No bugs observed in the exercised add-cloth, hang/move, erase, or readout behavior.
