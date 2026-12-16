# Report B: saving/report-a-missing-scenario

## Steps and results
- Step: Clear (already empty) Scenario name field, then press Save
  Result: pass
  Actual: Status area showed "scenario name is empty". Opening scene kept running: tick advanced (445 at load to 1183 after Save) and counters stayed bodies 3, particles 60, constraints 104.
- Step: With Scenario name still empty, press Load
  Result: pass
  Actual: Status area showed "scenario name is empty". Opening scene kept running: tick advanced to 1937 and counters stayed bodies 3, particles 60, constraints 104.
- Step: Type unsaved name `no such scenario` and press Load
  Result: pass
  Actual: Status area showed `no saved scenario named "no such scenario"`. Scene kept running (tick 2846 before Load to 3467 after, not reset) with counters unchanged at bodies 3, particles 60, constraints 104.
- Step: Press Pause, note tick, type a different unsaved name (`another missing scenario`) and press Load
  Result: pass
  Actual: After Pause the button switched to Play and tick was 3737. After typing the new name and pressing Load, status showed `no saved scenario named "another missing scenario"`, tick stayed at 3737, counters stayed bodies 3, particles 60, constraints 104, and the scene remained paused (Play still shown).

## What works well
- Empty-name Save and Load both report "scenario name is empty" without disturbing the running Opening scene.
- Missing-name Load names the missing scenario in the status message and does not reset or alter the scene, whether running or paused.
