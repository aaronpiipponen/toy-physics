# Report B: controls/pause-and-resume

## Steps and results
- Step 1: Opened the playground at http://127.0.0.1:8912/ in the desktop browser and inspected the Toggles section; read the Readout tick twice.
  Result: pass
  Actual: The Toggles section holds a button labelled "Pause" with the same shape, color and text style as the "Reset" button in Scenarios. Readout tick climbed from 473 to 680 between two reads, and the cloth scene was running.
- Step 2: Clicked "Pause".
  Result: pass
  Actual: The label changed to "Play" and the button filled with a distinct purple accent highlight (Reset kept the ordinary dark appearance). The tick counter stopped at 1001 across two reads and the scene stayed drawn in place.
- Step 3: Took a screenshot, then pressed Tab once.
  Result: pass
  Actual: Focus moved to the Reset button (its focus ring visible), and the purple pressed highlight on the Play button stayed visible. Tick remained at 1001.
- Step 4: Clicked "Play".
  Result: pass
  Actual: The label returned to "Pause" and the button returned to the ordinary dark appearance. Readout tick began climbing again (1727 → 1734).
- Step 5: Clicked "Pause" once more, verified the state, then clicked "Play".
  Result: pass
  Actual: While paused the button showed "Play" with the purple pressed highlight and tick held at 2227 across two reads. Clicking Play restored "Pause" with the ordinary appearance and tick resumed climbing (2774 → 2781). The simulation is left running.

## Improvements
- When paused, the screenshot annotation box overlaps the button edge, so a distinct pressed border cannot be distinguished from the accent fill alone; the accent fill alone already reads clearly, so no change required.

## What works well
- Pause/Play toggling, the accent highlight as a true pressed state (persisting off-focus), the label swap, tick stop/resume and scene resume all behaved exactly as the story promised.
- Reset and Pause share a consistent ordinary button appearance, making the pressed state stand out.
