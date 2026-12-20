# Report A: opening-scene/cloth-patches-drape

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and observed the opening canvas at reset (tick 0) and while running (ticks 482, 1045 and 2208).
  Result: fail
  Actual: The dark canvas and compact top toolbar are present, but only one rectangular cloth grid is visible, pinned along its top row at the upper left. The rest of the canvas contains three white circles and no second cloth patch. The readout shows `bodies 3`, `particles 60`, `constraints 104`.
- Step: Watched the visible cloth patch across ticks 0 through 2208, including after pressing Reset and while playing.
  Result: fail
  Actual: The cloth grid stayed in exactly the same rectangular pose in every observation. It did not droop or drape under gravity and did not sway left-to-right in a breeze. The three white circles moved and fell to the bottom of the canvas, while the cloth vertices remained fixed and static.
- Step: Checked the cloth mesh for fragmentation or lost particles after letting the simulation settle.
  Result: pass
  Actual: The visible patch remained a connected grid with the particle and constraint counts unchanged (`particles 60`, `constraints 104`) through tick 2208, with no missing particles or fragments.
- Step: Pressed Pause, Play and Reset; checked that the toolbar and simulation controls work.
  Result: pass
  Actual: Pause froze the tick counter, Play resumed it, and Reset returned the simulation to tick 0 with the initial positions restored.

## Bugs
### Only one cloth patch is visible
- Steps: Open http://127.0.0.1:8912/, observe the canvas at tick 0 and during play.
- Expected: Two cloth patches hang from pinned top rows and both are visible on the canvas.
- Actual: Only one cloth patch is visible at the upper left; the remainder of the canvas is empty apart from three white circles. The readout reports 60 particles and 104 constraints in total.
### Cloth patch does not drape or sway
- Steps: Open http://127.0.0.1:8912/, Reset to tick 0, Play, and compare the cloth between ticks 0, 482, 1045 and 2208.
- Expected: The patch bends and drapes under gravity and sways left-to-right in the breeze, settling as a connected mesh.
- Actual: The patch remains an unchanged, rigid-looking rectangle at every observed tick, with no visible vertex movement. Only the white circles move (falling to the bottom). The cloth appears unaffected by gravity and wind.

## What works well
- The page opens on a dark canvas with the compact Drag/Pause/Reset toolbar across the top.
- The tick counter advances during play, and Pause, Play and Reset respond as expected.
- The existing cloth mesh retains its particles and constraints without falling apart or losing particles.
