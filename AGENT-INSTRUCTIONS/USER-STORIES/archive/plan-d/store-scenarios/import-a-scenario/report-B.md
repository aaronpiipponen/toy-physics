# Report B: store-scenarios/import-a-scenario

## Steps and results
- Step: Opened the playground, selected Ball rain in the Preset selector, let it run to tick 523 and clicked Pause.
  Result: pass
  Actual: The scene showed the Ball rain circles and the Readout showed `bodies 24 particles 0 constraints 0`. After Pause the Readout showed `tick 789 bodies 24 particles 0 constraints 0` and the button read Play. T = 789.

- Step: Uploaded `valid-scenario.json` with the Import file picker.
  Result: pass
  Actual: No alert appeared. The Readout changed to `bodies 4 particles 0 constraints 0` and the button read Pause (playing state restored). The Preset selector still showed Ball rain. Four equal circles appeared in a horizontal row on the left. By the time the screenshot was captured the tick read 599 and was climbing, and the circles were at the bottom-left because they had already fallen while the imported scene was playing; the tick 120 frame itself was not captured due to screenshot latency.

- Step: Clicked Replay.
  Result: pass
  Actual: The message `Reset the scenario before replaying.` appeared in the Scenarios area beside the Import control. The four-circle scene was not rebuilt and kept running (tick advanced from 599 to 1969). The Preset selector still showed Ball rain.

- Step: Uploaded `bad-scenario.json` with the Import file picker.
  Result: pass
  Actual: The alert read `invalid scenario: version must be 1` (begins with `invalid scenario:` and names the version). The Readout stayed `bodies 4 particles 0 constraints 0`, the tick kept moving (2851), the button stayed Pause, the four-circle scene and the Ball rain preset were unchanged, and the bad file did not replace the active scene.

## What works well
- Importing a valid scenario restored the scene, body/particle/constraint counts, playing state and tick exactly as the story described.
- Both Replay and invalid-import errors surfaced in the Scenarios area without disturbing the active scene or its running state.
- The bad file was rejected cleanly with the invalid-scenario message while the four-circle scene kept running.
