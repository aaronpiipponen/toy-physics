# Report A: counters/watch-the-counters-move

## Steps and results
- Step: Opened the playground at http://127.0.0.1:8911/ with the Opening preset running and read the counter row across the top.
  Result: pass
  Actual: Counters showed tick, bodies 3, particles 60 and constraints 104, with the button labelled Pause, indicating the scene was running.
- Step: Sampled the counters again a few seconds later while leaving the scene running.
  Result: pass
  Actual: Tick had climbed from about 541 to 865 (and to 1737 in a later screenshot), while bodies stayed 3, particles 60 and constraints 104.
- Step: Checked the body and particle counts against the scene on screen in a screenshot.
  Result: pass
  Actual: The cloth grid on screen is 10 particles wide by 6 tall (60 particles), and 3 round bodies are visible resting at the bottom. The 104 constraints also match the grid (54 horizontal + 50 vertical links).
- Step: Clicked Pause and sampled the counters twice in succession.
  Result: pass
  Actual: The button changed to Play and the tick stayed frozen at exactly 1163 on both samples, with bodies/particles/constraints unchanged.
- Step: Clicked Play to resume and sampled the counters again.
  Result: pass
  Actual: The button changed back to Pause and the tick was climbing again, at 1555 and rising (well above the frozen 1163).
- Step: Clicked Reset and re-read the counters.
  Result: pass
  Actual: Tick restarted from a low value (435 by the time of the sample, already climbing again) while bodies 3, particles 60 and constraints 104 again described the Opening scene.

## What works well
- The tick counter climbs continuously while the scene runs, freezes exactly when paused, and climbs again when Play is pressed.
- Bodies (3), particles (60) and constraints (104) in the counter row accurately describe the Opening scene on screen, as verified against the visible cloth grid and bodies.
