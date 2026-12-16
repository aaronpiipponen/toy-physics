# Report B: readout/counters-move-with-the-simulation

## Steps and results
- Step: 1. Freshly loaded page playing; read tick counter twice a few seconds apart
  Result: pass
  Actual: First reading tick 389 with stats ticks 389; later reading tick 605 with stats ticks 605. The counter climbed and both readouts matched each time.

- Step: 2. Press Pause and read the tick counter twice, a few seconds apart
  Result: pass
  Actual: Button read Play; first paused reading was tick 809 / stats ticks 809, and the second reading a few seconds later was still tick 809 / stats ticks 809.

- Step: 3. Press Play and read the tick counter again after a few seconds
  Result: pass
  Actual: Button read Pause again; tick had climbed from the paused 809 to 1341, with stats ticks 1341 matching.

- Step: 4. Compare body, particle and constraint counters with the scenario stats readout
  Result: pass
  Actual: Main counters showed bodies 3, particles 60, constraints 104 while the stats readout showed bodies 3, particles 60, ticks matching the tick counter. Bodies and particles matched the stats values.

- Step: 5. Choose Ball Rain in the Preset menu
  Result: pass
  Actual: After selecting Ball Rain, counters showed bodies 40, particles 0, constraints 0, and the stats readout showed bodies 40, particles 0 with ticks matching the main tick counter (604 at the reading, far below the pre-switch value above 2693, reflecting the restart followed by elapsed playing time).

- Step: 6. Choose Opening in the Preset menu
  Result: pass
  Actual: Counters returned to bodies 3, particles 60, constraints 104 (non-zero), tick restarted (447 at the reading, elapsed since the switch, below the Ball Rain count that had since exceeded 604), and the stats readout matched: bodies 3, particles 60, ticks 447.

## What works well
- Tick counter and stats ticks value stayed in lock-step while playing, while paused, and after preset switches.
- Pause/Play button label correctly flipped between Pause and Play, and pausing froze both tick readouts.
- Preset switches updated bodies/particles/constraint counters and the stats readout together (Opening: 3/60/104; Ball Rain: 40/0/0).
