# Report B: replay-a-run/replay-after-loading-a-slot

## Steps and results
- Step: Select Ball rain in the Preset selector, let it run past tick 100 (tick 1879 readout at save time), type `ball run` in Slot name and click Save.
  Result: pass
  Actual: Preset switched to Ball rain and the scene reset itself to 24 bodies, 0 particles, 0 constraints and ran to tick 1879. After Save, the Saved slots selector showed `ball run` and the Load button became enabled.
- Step: Select Cloth drape in the Preset selector, let it run past tick 100 (tick 493 readout), select `ball run` in Saved slots and click Load.
  Result: pass
  Actual: Cloth drape ran at 0 bodies, 96 particles, 172 constraints. After Load, the scene became the saved Ball rain scene: 24 bodies, 0 particles, 0 constraints at tick 1854 and kept running (tick climbed to 3084 over later screenshots). The Preset selector still showed Cloth drape. No alert message appeared.
- Step: Click Replay.
  Result: pass
  Actual: The message `Reset the scenario before replaying.` appeared at the right end of the top controls row. The loaded Ball rain scene stayed at 24 bodies and kept running (tick 3084 then 3340 across two screenshots); it was not rebuilt.
- Step: Click Reset.
  Result: pass
  Actual: The alert message cleared. The scene was rebuilt as Cloth drape (flat grid visible, matching the preset still shown in the Preset selector) at 0 bodies, 96 particles, 172 constraints; tick read 518 on the first screenshot and climbed to 1081 on the next.
- Step: With the cloth running past tick 100 (tick 1081), click Replay.
  Result: pass
  Actual: No alert message appeared. The scene returned to the starting flat cloth grid of Cloth drape (visibly flat again compared with the slightly drooped state at tick 1081), tick read 543 and climbed to 824, and it kept running. The Preset selector still showed Cloth drape with counts 0 bodies, 96 particles, 172 constraints.

## What works well
- Selecting a preset resets the scene and runs it, and the live readout clearly shows tick, bodies, particles and constraints.
- Save/Load round-trips the scene and tick correctly: loading `ball run` restored the saved Ball rain scene at the saved tick while leaving the Preset selector showing Cloth drape.
- Replay refuses to rebuild after a Load with the clear message `Reset the scenario before replaying.` and leaves the loaded scene running untouched.
- Reset clears the alert, rebuilds the preset shown in the selector, and Replay then rewinds Cloth drape to its flat starting grid and continues running.
- The statistical readout (tick, bodies, particles, constraints) and alert/status text are readable and update live.
