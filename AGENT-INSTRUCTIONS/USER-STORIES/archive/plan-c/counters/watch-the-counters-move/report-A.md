# Report A: counters/watch-the-counters-move

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and read the counter readout at the top of the panel
  Result: pass
  Actual: Readout was legible in both page text and screenshot as `tick 430 bodies 3 particles 60 constraints 104` — plain whole numbers, white monospace text on the dark panel at the top-left.

- Step: Watched the counters over successive readings while the scene ran on its own (no Play press needed on load)
  Result: pass
  Actual: Tick climbed across readings (426, then 430 in the screenshot, then 684 on a later page-text read) while bodies (3), particles (60) and constraints (104) stayed unchanged at every reading.

- Step: Compared the steady counts against what is visible in the scene
  Result: pass
  Actual: The scene showed a cloth grid consistent with 60 particles and three white circular bodies along the bottom, matching `bodies 3` and `particles 60`.

- Step: Cross-checked that tick tracks the simulation by pressing Pause, re-reading, then resuming with Play
  Result: pass
  Actual: While paused, two successive readings both showed tick 968 with the other counts unchanged; after resuming, the button returned to "Pause" and the scene was left running.

## What works well
- Simulation starts running on load and the tick count climbs immediately and monotonically.
- bodies, particles and constraints read as steady whole numbers that match the visible scene and do not flicker or drift while the scene just runs.
- The readout is legible: all four counters sit in one line at the top of the panel in a clear monospace style.
- Tick is tied to the simulation state, not a free-running label — it freezes when paused and resumes on Play.
