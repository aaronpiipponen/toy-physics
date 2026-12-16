# Report A: readout-and-playback/pause-and-resume-with-visible-state

## Steps and results
- Step: Open http://127.0.0.1:8911/ and observe the running scene and tick counter
  Result: pass
  Actual: The Opening scene was running; the first screenshot showed `tick 478 bodies 3 particles 138 constraints 225`. The playback control in the top row was labelled "Pause".
- Step: Click "Pause"
  Result: pass
  Actual: The button immediately changed its label from "Pause" to "Play". A subsequent screenshot showed `tick 838`, and a second screenshot taken right after also showed `tick 838`, so the tick counter (and scene) had frozen straight away.
- Step: Click "Play" to resume
  Result: pass
  Actual: The button immediately changed its label back from "Play" to "Pause". The next screenshot showed `tick 1308`, so the scene and tick counter resumed advancing straight away.
- Step: Press Space while playing (help text reads "Space/P pause")
  Result: pass
  Actual: The button switched to "Play" (paused state); clicking it again restored the "Pause" label and running state.

## Improvements
- The story context describes Pause and Reset as sitting "Under the Playback heading", but no visible "Playback" heading or group label was seen on the page in the screenshots — the controls appear as unlabelled rows at the top. The button's own Pause/Play label does convey the state clearly, so this is cosmetic.

## What works well
- The Pause/Play button label swaps instantly and unambiguously with the simulation state.
- Pausing freezes the tick counter immediately (838 held across consecutive screenshots), and resuming restarts advancement immediately (838 → 1308).
