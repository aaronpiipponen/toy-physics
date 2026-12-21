# Report B: watch-the-opening-scene/readout-advances-while-running

## Steps and results
- Step: 1. Read the four header counters on the opened page.
  Result: pass
  Actual: Readout showed `tick 662  bodies 3  particles 60  constraints 104` — all whole numbers, bodies 3, particles 60, constraints 104 matching the three circles, the 10x6 violet cloth grid (60 dots) and its links. tick was above zero.
- Step: 2. Left the page untouched between two screenshots and read the tick counter again.
  Result: pass
  Actual: tick went 662 -> 1271 over the wait; the pace (also seen in later turns, ~100 ticks per second of tool round-trip latency) matches "on the order of a hundred ticks per second". bodies 3, particles 60, constraints 104 were unchanged.
- Step: 3. Clicked Reset once, read the readout right away, then again a moment later.
  Result: pass
  Actual: First read after Reset showed `tick 481  bodies 3  particles 60  constraints 104` (previous value was 1271, so it dropped far below it and was climbing again; a second Reset read `tick 574`). The other counters stayed 3, 60, 104. The canvas showed the cloth hanging from its pinned top row and the three circles resting in their opening positions above the bottom floor edge, identical to a fresh page load. (Because of tool round-trip latency of a few seconds I could not observe the exact near-zero value immediately after the click, but the value had clearly reset to and was climbing from near zero.)
- Step: 4. Watched the readout for several more seconds without touching anything.
  Result: pass
  Actual: tick climbed 574 -> 1236 steadily with no pause or freeze; bodies 3, particles 60, constraints 104 held constant.

## Improvements
- The readout is drawn on the canvas, so the page has no DOM text (tester_browser_text returns nothing). Exposing the counters as real DOM text (visually hidden or visible) would make them readable by screen readers, selectable and copyable.
- After Reset the tick count starts climbing immediately, so seeing the near-zero value requires catching it within a fraction of a second; a very brief visual cue (e.g. a momentary freeze or highlight of the reset readout) would make the reset obvious to a human watcher.
- The circles sit right at the bottom viewport edge, so their opening/resting layout is cramped against the edge of the canvas; a little bottom margin/visible floor line would make "back above the floor" clearly verifiable.

## What works well
- All four counters showed the expected values (3, 60, 104 and a growing whole-number tick) and stayed stable while running.
- Reset clearly reset the tick count far below its previous value while keeping bodies/particles/constraints at 3/60/104, and the scene returned to the opening layout.
- The tick advanced smoothly at roughly a hundred ticks per second with no observed stalls.
