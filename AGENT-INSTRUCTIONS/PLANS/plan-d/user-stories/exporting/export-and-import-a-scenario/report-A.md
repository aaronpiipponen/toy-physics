# Report A: exporting/export-and-import-a-scenario

## Steps and results
- Step: Open the playground at the base URL (Opening scene running)
  Result: pass
  Actual: HUD showed `tick 477 bodies 3 particles 60 constraints 104` with the Opening cloth and balls, a running Pause button, and Export plus the Import file control in the top panel.
- Step: Click Export on the Opening scene
  Result: pass
  Actual: The Export button accepted the click with no error and no disturbance to the scene. The visual browser does not surface the downloaded file itself, so the file name/content could not be inspected directly in this tool; the export action is corroborated by the second Export click below, after which the status label next to Replay changed to `exported scenario`.
- Step: Upload `imported-scenario.json` through the Import file control
  Result: pass
  Actual: The displayed scene was replaced immediately: HUD showed `tick 120 bodies 2 particles 4 constraints 3`, the canvas showed a short vertical rope (4 particles) and two white balls instead of the Opening cloth, and the status label read `imported scenario`. The Pause button changed to Play.
- Step: Confirm the imported scene is paused as saved
  Result: pass
  Actual: Repeated page reads held tick at 120 with the button showing Play; the scene did not advance on its own.
- Step: Click Play, then Pause again, then Export on the imported scene
  Result: pass
  Actual: Play resumed the imported scene (button back to Pause, tick advanced well past 120, counts unchanged at 2 bodies / 4 particles / 3 constraints). Pausing again left it stopped (Play, tick 915 on the later read), and clicking Export set the status label to `exported scenario` without changing the scene counts or paused state.

## Improvements
- After importing, the Preset dropdown still shows `Opening` even though the canvas shows the imported scene and the status label says `imported scenario`; the dropdown could be cleared or relabelled so it does not contradict the displayed scene.
- Export gives only a small status-label change (`exported scenario`); naming the downloaded file in the UI would make it clearer that a JSON download was offered.

## What works well
- Importing `imported-scenario.json` fully replaced the Opening scene: counters, canvas contents and status label all changed to the file's scene (2 bodies, 4 particles, 3 constraints at tick 120).
- The imported scene arrived paused exactly as saved (Play button, stationary tick), and resuming with Play ran the imported scene normally.
- Export is available in the top panel alongside Import and Save/Load, and clicking it registered feedback (`exported scenario`) without disturbing the paused scene.
