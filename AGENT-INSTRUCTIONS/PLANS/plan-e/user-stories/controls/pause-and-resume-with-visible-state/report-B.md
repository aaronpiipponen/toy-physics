# Report B: controls/pause-and-resume-with-visible-state

## Steps and results
- Step: 1. Opened the playground and let the opening scene start moving.
  Result: pass
  Actual: Button read "Pause" in a dark, ordinary unpressed appearance; the tick counter was advancing (435 in the first screenshot).

- Step: 2. Clicked the Pause button once.
  Result: pass
  Actual: Button changed to "Play" with a visibly different purple pressed appearance on the button itself, distinct from the dark unpressed "Pause" button and from Reset below it.

- Step: 3. Watched the tick counter and scene for a few seconds while paused.
  Result: pass
  Actual: Tick held still at 595 across repeated screenshots/text reads, and the scene positions were unchanged between screenshots.

- Step: 4. Hovered over the pressed button.
  Result: pass
  Actual: With the pointer left over the button after clicking, the "Play" button kept its solid purple pressed appearance and did not revert to the ordinary unpressed look.

- Step: 5. Clicked the button again to resume.
  Result: pass
  Actual: Button read "Pause" again and returned to its unpressed (dark/grey) appearance; tick had climbed to 1083 in the following screenshot.

- Step: 6. Watched for a few seconds after resuming.
  Result: pass
  Actual: Tick counter continued climbing (1083, then 1225 on the next read), agreeing with the unpressed "Pause" button.

- Step: 7. Paused once more, then clicked Reset.
  Result: pass
  Actual: Scene rebuilt to the opening arrangement (cloth grid restored at top, three bodies back near the top, tick reset to 0) while the simulation stayed stopped: tick remained 0 on a following read and the button still read "Play" with its purple pressed appearance.

## What works well
- The pressed state is shown directly on the toggle button itself (purple fill), is distinct from both the unpressed state and the ordinary hover state, and persists while hovered.
- Label, button appearance, tick counter, and scene motion agree in every state, including after Reset while paused.
