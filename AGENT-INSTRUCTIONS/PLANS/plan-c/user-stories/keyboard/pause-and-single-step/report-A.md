# Report A: keyboard/pause-and-single-step

## Steps and results
- Step: Opened the playground at http://127.0.0.1:8912/ with no pointer action and confirmed the simulation auto-runs (tick counter advanced, e.g. 564 → 570).
  Result: pass
  Actual: Tick counter increased continuously on load; Pause button was shown while running.
- Step: Pressed Space to pause from the keyboard.
  Result: pass
  Actual: Button changed from "Pause" to "Play" and the tick counter froze (two successive reads both showed tick 815).
- Step: While paused, pressed `.` three times in separate checks (with `n` tried once in between) to single-step.
  Result: pass
  Actual: First `.` advanced tick 815 → 816, second `.` advanced 816 → 817; exactly one tick per press, and the button stayed "Play" (still paused) afterwards. The attempted `n` key left the tick unchanged at 816.
- Step: Pressed Space again while paused to resume.
  Result: pass
  Actual: Button changed back to "Pause" and the tick counter resumed advancing (e.g. 1291 → 1875 on later reads).
- Step: While running, pressed `.` to check it does not pause or disturb play.
  Result: pass
  Actual: Button stayed "Pause" and the tick kept advancing normally; no pause was triggered.

## Bugs
### Space does not pause when a toolbar button has focus
- Steps: Click the "Drag" tool button (it gains keyboard focus, shown by the focus outline), then press Space.
- Expected: Per the story goal, Space pauses/resumes without reaching for the pointer, regardless of where focus happens to be.
- Actual: The simulation keeps running and the button stays "Pause"; Space instead re-activates the focused "Drag" button (standard native button activation), so the global pause shortcut is unavailable in that state.

## Improvements
- No on-page hint names the Space (pause) or `.` (single-step) keys, so a keyboard user has to discover them by trial. A short hint near the Pause button would help.
- Single-step works only via `.`; the common alternative `n` did nothing. Documenting the intended key (or accepting `n` as well) would reduce confusion — noted as discoverability only, since `.` itself worked exactly as wanted.

## What works well
- Space cleanly toggles pause/resume from the keyboard when no button is focused, with the Pause/Play label staying in sync.
- While paused, each `.` press advances the world by exactly one tick (verified 815 → 816 → 817) without resuming playback — precisely the small, visible step the story asks for.
