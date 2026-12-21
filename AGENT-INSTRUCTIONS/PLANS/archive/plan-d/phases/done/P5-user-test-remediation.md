## Phase P5 - User test remediation

**Status:** done.
**Depends on:** D1, D2, D3 and P4 (`phases/done/`), and `user-stories/report.md` problems P1 to P5.
**Gate level:** standard - bounded UI, preset and scenario-envelope behavior, proved by inline headless assertions in `check.mjs`, the fast phase gate and the browser-load gate at desktop and phone widths.

**Frozen contract:**

- Cloth motion (P1): `Cloth drape` pins its first and last top-row particles and unpins the top-row interior; `Opening` pins only its top-left particle and unpins the rest of the top row. Both cloths deform from tick zero under gravity. `check.mjs` asserts Cloth drape displaces more than 5 px over 600 ticks and Opening's unpinned cloth drops more than 1 px in 60 ticks while its anchor stays at `(120, 60)`.
- Resting stack (P2): `Stack corner` builds 25 radius-18 circles in five rows of five, each row 2 px clear of the row above, all starting with `sleeping: true`. `stepFallingBodies` skips sleeping bodies, and `pullGrab` still wakes a grabbed body before the body step. `check.mjs` asserts the stack starts asleep, moves no position over 600 ticks, and keeps five y levels of five bodies at 25 distinct rounded positions. No body-body collision or second body step is added.
- Floor margin (P3): `js/main.js` derives world height as canvas height minus a 24 px floor margin for preset builds, load, replay and resize; `drawWorld` draws the floor line at `world.height`, leaving a 24 px strip below it. Settled bodies rest with their lower edge on the floor line.
- Stable readout (P4): `.readout` is a wrapping flex container with the existing `8px 16px` gap, `.panel-group` stays `display: contents`, each counter is `nowrap` with a right-aligned inline-block output, `#counter-tick` reserves `6ch` and the other counters reserve `4ch`. Toolbar controls keep fixed positions across counter width changes at desktop and phone widths with no horizontal scroll or overlap.
- Preset selection after load and import (P5): the scenario format is version 2 and the envelope carries a required `preset` string validated through `findPreset`; `serializeScenario(world, paused, preset)` writes it and `deserializeScenario` returns `{ world, paused, preset }`. Version 1 data throws `unsupported scenario version: 1`. `js/main.js` `applyScenario` returns `{ paused, preset }`, sets `selectedPreset` and clears `runPreset`, so Replay still asks for Reset first; `js/app.js` writes `presetSelect.value` from the returned preset on Load and Import. A failed load or import changes no state. `docs/scenarios.md` and `docs/requirements.md` items 44, 46 and 49 state the preset behavior.
- Invariants: `js/world.js` and `js/scenarios.js` stay DOM-free; random draws stay in `js/rng.js`; fixed ticks stay unchanged; no new control, storage key, migration, version 1 reader, config key or retained record is added; `check.mjs` stays one inline script with 0 test functions; no plan identifier, finding number or date appears in permanent docs or source comments.

**Consumers:** the separate release row closes and archives the plan; the closed user test is not retried.
