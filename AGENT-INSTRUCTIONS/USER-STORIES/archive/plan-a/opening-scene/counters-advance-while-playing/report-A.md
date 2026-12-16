# Report A: opening-scene/counters-advance-while-playing

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and read the counter readout across the top via text and screenshot.
  Result: pass
  Actual: Readout showed `tick 489`, `bodies 3`, `particles 118`, `constraints 188`, alongside Pause and Reset buttons. Screenshot showed the opening scene playing on the canvas: two pinned cloth/soft-body grid patches in the upper left/centre and a vertical rope between them, plus three white circular bodies resting at the bottom edge, consistent with `bodies 3`.

- Step: Re-read the readout after a short interval while the scene kept playing.
  Result: pass
  Actual: Tick advanced from 489 to 507 on the next readout and then to 717, while `bodies 3`, `particles 118` and `constraints 188` remained stable, showing non-zero particle/constraint counts for the cloth, soft body/ropes on screen.

- Step: As a control, clicked Pause, re-read twice, then clicked Play to resume.
  Result: pass
  Actual: Button changed Pause → Play and tick held fixed at 985 across two reads; after Play, button returned to Pause and tick advanced again (1462 on next read). This confirms the upward tick movement is live play, not a static label.

## What works well
- Tick count continuously advances while the scene plays, with no user action needed.
- Bodies (3), particles (118) and constraints (188) are displayed in the top readout and stay stable during undisturbed play.
- Screenshot/visual scene matches the counts: grid patches and rope account for the particle/constraint totals, and three circular bodies are visible at the floor.
- Pause/Play control behaves coherently with the tick readout (freezes and resumes advancement).
