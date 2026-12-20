# Report B: opening-scene/counters-move

## Steps and results
- Step 1: Opened http://127.0.0.1:8911/ and let the scene appear.
  Result: pass
  Actual: Page loaded with the live canvas scene (two cloth patches, two hanging loops/ropes, three circles) and four labelled counters in a row at the top-left: `tick 505  bodies 3  particles 95  constraints 146`, with Pause and Reset buttons beside them. (The counters are drawn on the canvas, so the page-text tool reports no body text; they are clearly readable in the screenshot.)
- Step 2: Read the four counters.
  Result: pass
  Actual: `tick 505`, `bodies 3`, `particles 95`, `constraints 146`. The canvas shows three circles, two cloth grids with pin dots and links, and two hanging loop/rope chains, consistent with 3 bodies / 95 particles / 146 constraints.
- Step 3: Noted tick 505, waited a couple of seconds without pressing anything, then re-read the counters.
  Result: pass
  Actual: tick had risen to 1091 on the next screenshot, then 1588 on the one after that. It kept climbing steadily and did not stay at 0 or its earlier value.
- Step 4: Watched the scene and the counters together for a few more seconds.
  Result: pass
  Actual: tick reached 2515 and continued rising. bodies 3, particles 95 and constraints 146 remained unchanged throughout; no counter was blank or negative. The cloth, loops/rope and circles visibly shifted between the first and later screenshots; after settling near rest they moved subtly while the tick kept advancing.

## What works well
- All four counters are rendered in a clear row above the canvas with readable labels and values matching the visible scene.
- The tick counter advances continuously (505 -> 1091 -> 1588 -> 2515) while bodies/particles/constraints stay stable at 3/95/146.
- No counter ever showed a blank, negative or nonsensical value.
