# User test: plan-d

## Coverage
| Story | A | B |
|---|---|---|
| presets/reset-reproduces-the-selected-preset | pass | fail |
| presets/run-each-preset | fail | fail |
| readout/counters-move-with-the-simulation | pass | pass |
| saving-and-loading/export-and-import-a-scenario | pass | pass |
| saving-and-loading/save-and-load-a-slot | fail | pass |

## Problems
### P1 Rope Drop ropes do not swing or fall when played
- Story: presets/reset-reproduces-the-selected-preset (B)
- Steps: Choose Rope Drop, press Play, and wait several seconds (tick 458 → 1209 observed).
- Expected: Ropes swing and fall away from the starting arrangement.
- Actual: Both ropes remain hanging vertically in exactly their starting positions indefinitely; only the tick counter advances.
- Kind: ui-interactive
- Status: candidate

### P2 Stack Corner does not build a recognisable stack
- Story: presets/run-each-preset (A)
- Steps: Select "Stack Corner" in the Preset menu and let it run (observed at ticks 404, 534 and 736 across two selections).
- Expected: Every preset builds its own recognisable scene straight away — a stack of bodies recognisable in the corner.
- Actual: Only four white circles in a row at the extreme bottom-right edge are visible, despite the counter reporting 16 bodies. The stack is not recognisable as a stack of 16 bodies in the viewport.
- Kind: ui-interactive
- Status: candidate

### P3 Re-choosing the already-selected preset does not rebuild/reset the scene
- Story: presets/run-each-preset (B)
- Steps: Open the playground (Opening loads by default), press Pause (tick settles at 623), choose Opening in the Preset menu again, then press Play.
- Expected: Scene rebuilds at once and tick counter climbs from 0.
- Actual: No rebuild and no tick reset; tick continued from 623 to 1189 after Play. Choosing a different preset and then returning to Opening does rebuild and reset correctly.
- Kind: non-interactive
- Status: candidate

### P4 Preset menu does not follow the loaded slot
- Story: saving-and-loading/save-and-load-a-slot (A)
- Steps: Save the paused Opening scene as `MySlot1`; change preset to Stack Corner and let it run; Load `MySlot1`; then click Reset.
- Expected: After loading, the Preset menu reflects the loaded scene (Opening), so Reset rebuilds that scene — or at least does not silently switch to a different preset.
- Actual: After Load, the canvas/counters were the saved Opening scene (tick 1066, particles 60) but the Preset menu still showed "Stack Corner". Clicking Reset then rebuilt Stack Corner (tick 0, bodies 16, particles 0, constraints 0), discarding the loaded scene's preset identity.
- Kind: non-interactive
- Status: candidate
