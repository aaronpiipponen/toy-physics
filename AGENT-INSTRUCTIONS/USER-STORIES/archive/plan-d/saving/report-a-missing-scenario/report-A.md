# Report A: saving/report-a-missing-scenario

## Steps and results
- Step: Opened the playground at http://127.0.0.1:8911/ with the Opening preset running (tick advancing, bodies 3, particles 60, constraints 104), leaving the Scenario name field empty, and clicked Save
  Result: pass
  Actual: Status area next to Replay showed `scenario name is empty`. The Opening scene kept running undisturbed (tick continued to advance; bodies/particles/constraints unchanged).

- Step: Clicked Load with the Scenario name field still empty
  Result: pass
  Actual: Status area showed `scenario name is empty`. The Opening scene kept running undisturbed (tick continued; bodies 3, particles 60, constraints 104 unchanged).

- Step: Typed `never-saved-xyz-123` (a name never saved) into Scenario name and clicked Load
  Result: pass
  Actual: Status area showed `no saved scenario named "never-saved-xyz-123"`. The Opening preset remained selected and the scene kept running undisturbed (tick continued; bodies 3, particles 60, constraints 104 unchanged).

- Step: Reloaded the page, entered a whitespace-only name (spaces) in Scenario name, and clicked Save
  Result: pass
  Actual: Status area showed `scenario name is empty`. The Opening scene kept running undisturbed.

## What works well
- Empty-name Save and Load both give a clear, immediate status message instead of failing silently or disturbing the scene.
- Loading a never-saved name names the missing scenario in the message (`no saved scenario named "never-saved-xyz-123"`), making it easy to spot a typo.
- In every case the running Opening scene continued (tick advancing, counts unchanged, preset still Opening) — no reset, crash, or blank canvas.
- Whitespace-only names are treated as empty, consistent with having no name at all.
