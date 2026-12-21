## Phase P4 - Survey remediation

**Status:** active.
**Depends on:** D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`) and the accepted survey note `findings/closing-survey-2026-12-21.md`, findings 1 to 7.
**Scope:** fix findings 1 to 7 in the closing survey: make `check.mjs` satisfy REPO-RULES §3a with throw-only assertions, representative bad-version, bad-shape and bad-paused cases, and the small inline coverage additions; validate a body's finite-number `density` in `js/world.js`; wrap Export in the error-line handling and read storage inside the guarded mount setup in `js/app.js`; save slots as own properties in `js/scenarios.js`; correct `docs/scenarios.md` and the `js/app.js` header comment. The accepted no-action items and the out-of-scope observations in the survey note are excluded.
**Gate level:** standard - bounded runtime behavior in existing DOM-free and wiring modules, with headless checks, the fast phase gate and the browser load gate; no config, schema, migration, authoritative store or security boundary changes.
**Simplicity statement:** The phase adds no new test functions, no new test helper, no new error branch beyond the finite-number `density` check beside `radius`, no validation of item-id uniqueness or order, and no validation of event ticks or records. It removes the message-fragment matching and the one-by-one field mutations from `check.mjs`. It does not add storage recovery, retry or fallback behavior when storage access fails, and it keeps one storage read inside the existing mount guard. It introduces no new storage key, file format, config key, control or persistent record.

**Current state (verified):**
- `check.mjs` exports an inline script with 0 test functions. `expectThrow(label, run, pattern)` at lines 135 to 146 inspects `thrown.message.includes(pattern)`, and the unknown-event check at lines 72 to 78 inspects `error.message.startsWith("unknown event type")`. The validation block at lines 182 to 218 asserts exact message fragments and mutates `version`, `particles`, `paused`, `nextId`, a particle's `position`, a body's `kind` and `material`, and a constraint's `a`. The slot block at lines 240 to 241 checks exact messages for a missing slot and a blank name.
- `check.mjs` lines 148 to 181 cover the serialized world round trip through a JSON copy and a paused-true envelope round trip. Lines 243 to 276 cover replay equality and record-shape equality through `canonical`.
- `js/world.js` `validateBody(body, index)` at lines 76 to 86 validates object shape, finite-number `id`, `position`, `velocity` and `radius`, boolean `sleeping`, `kind === "circle"`, and `material` as an own key of `MATERIALS`; it does not check `density`. `makeFallingCircle` in `js/bodies.js` gives every body a numeric `density` (default 1), and `serializeWorld`/`deserializeWorld` copy every plain body field.
- `js/app.js` line 36 reads `const storage = window.localStorage;` before the only `try` block at lines 77 to 81, which guards only `refreshSlotSelect()`. The Export click listener at lines 101 to 104 clears `#scenario-error` before calling `downloadScenario(document, hooks.captureScenario())` and has no `try`/`catch`. Save, Load, Import and Replay each write `error.message` to `#scenario-error` on failure and clear it on success.
- `js/scenarios.js` `saveSlot(storage, name, scenario)` at lines 173 to 180 assigns `slots[trimmed] = scenario` on the object returned by `readSlots`, so a trimmed name `__proto__` invokes the inherited setter instead of creating an own property. `listSlotNames` uses `Object.keys` and `loadSlot` uses `Object.hasOwn`, so such a slot is neither listed nor loaded.
- `docs/scenarios.md` line 21 says `next ids`; line 29 states that Replay leaves the same positions with no canvas-size condition. `js/app.js` line 3 says an on toggle or a selected tool carries `aria-pressed="true"`, while this module only sets it on the Pause button.

**Read first (do not invent):**
- `check.mjs` - full script; all assertions are inline and every existing assertion except the message-fragment and removed field-permutation checks stays.
- `js/world.js` - `validateBody(body, index)`, `deserializeWorld(data)`, `serializeWorld(world)` and `SCENARIO_VERSION`; the body validation and serialization seam being changed.
- `js/bodies.js` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` and the body fields it creates, including `density`.
- `js/scenarios.js` - `readSlots(storage)`, `saveSlot(storage, name, scenario)`, `listSlotNames(storage)`, `loadSlot(storage, name)`, `replayWorld(record, width, height, targetTick)` and `serializeScenario`/`deserializeScenario`; the slot write and replay event ownership being checked.
- `js/app.js` - `mountApp(document, hooks)` mount setup, the storage read, `setPaused`, and the Save, Load, Export, Import and Replay click handlers.
- `docs/scenarios.md` - the Exporting and importing and Replay sections.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/findings/closing-survey-2026-12-21.md` - findings 1 to 7 and the accepted no-action list.

**Build plan:**
1. `js/world.js`, `validateBody` - add `check(isFiniteNumber(body.density), \`${label} density must be a finite number\`);` beside the existing `radius` check. Leave all other body and scenario validation unchanged.
2. `js/scenarios.js`, `saveSlot` - replace `slots[trimmed] = scenario;` with `Object.defineProperty(slots, trimmed, { value: scenario, enumerable: true, writable: true, configurable: true });` so every trimmed name, including `__proto__`, is stored as an own enumerable property of the parsed slots object. Keep the existing trim, blank-name throw, `readSlots` call, `setItem` and return value unchanged.
3. `js/app.js`, mount setup - declare `let storage;` and move the storage read into the existing mount `try` block:
   ```js
   let storage;
   try {
     storage = window.localStorage;
     refreshSlotSelect();
   } catch (error) {
     errorText.textContent = error.message;
   }
   ```
   Keep the preset options, preset change listener, pause wiring and Reset wiring before this block, and keep every remaining listener registration after it, so a storage failure writes `error.message` to `#scenario-error` and the rest of the controls still wire. Do not add a second storage read or storage fallback.
4. `js/app.js`, Export click listener - wrap the click body in the same `try`/`catch` shape as Save and Replay:
   ```js
   exportButton.addEventListener("click", () => {
     try {
       downloadScenario(document, hooks.captureScenario());
       errorText.textContent = "";
     } catch (error) {
       errorText.textContent = error.message;
     }
   });
   ```
   A failure from `captureScenario()` or `downloadScenario()` writes `error.message` to `#scenario-error`; the line clears only after a successful download.
5. `js/app.js`, header comment - replace the second paragraph line 3 with current-behavior wording for this module, for example `// The Pause button shows Play while paused and Pause while playing, and carries aria-pressed="true" while paused.` Do not mention toggles or tools that this module does not wire.
6. `check.mjs`, `expectThrow` - change the signature to `expectThrow(label, run)`, remove the `pattern` parameter and the `thrown.message.includes(pattern)` branch, and keep the missing-throw error. Define the helper before its first use. Convert the unknown-event block at lines 72 to 78 to `expectThrow("unknown event type", () => applyEvent(pinned, { tick: 0, type: "unknown" }));`.
7. `check.mjs`, validation block lines 182 to 218 - base all three representative throw-only assertions on the already validated `envelope` (the JSON copy of `serializeScenario(scenarioWorld, true)` at line 176, whose world fields and boolean `paused` are valid), so each case isolates its single invalid value:
   - `expectThrow("bad version envelope", () => deserializeScenario({ ...envelope, version: 99 }));`
   - `expectThrow("non-numeric seed", () => deserializeScenario({ ...envelope, seed: "bad" }));`
   - `expectThrow("non-boolean paused", () => deserializeScenario({ ...envelope, paused: "yes" }));`
   Remove the `missing particles`, `zero nextId`, missing particle position, unknown body kind, unknown body material and unresolved constraint endpoint assertions, and remove the `openingSerialized` variable that only fed those checks. Do not add replacement field permutations or any message assertion.
8. `check.mjs`, slot throw assertions lines 240 to 241 - change both to `expectThrow("missing slot", () => loadSlot(slotStorage, "missing"));` and `expectThrow("blank slot name", () => saveSlot(slotStorage, "   ", slotScenario));`.
9. `check.mjs`, inline coverage additions (0 new test functions), all in the existing script:
   - After the `restoredScenario.paused === true` assertion, serialize `scenarioWorld` with `serializeScenario(scenarioWorld, false)` through a JSON copy, call `deserializeScenario` on it, and assert `restoredPlaying.paused === false` and `canonical(serializeWorld(restoredPlaying.world)) === canonical(serializeWorld(scenarioWorld))`.
   - Before any mutation used by later comparisons, build a throwaway `Cloth drape` world, call `serializeWorld` on it directly without a JSON round trip, take `canonical` of the returned object, mutate a particle position on the source world, and assert the canonical value of the serialized object did not change.
   - After the existing replay equality assertions, replay `record` with `replayWorld(record, 960, 540, 15)` and assert the particle named by `replayParticle.id` is unpinned in the returned world and `recordedEvents.length === 2`, proving the event stamped exactly at `targetTick` applies before the replay returns.
   - After the existing record-kept-events assertion on `replayed`, assert `replayed.recordedEvents.length === record.events.length` and that no `recordedEvents` entry is the same object reference as the entry at the same index in `record.events`. Do not assert internal message text.
   - In the slot block, before corrupting the stored slots, save a scenario under the name `"__proto__"` with the existing `slotStorage`, assert `saveSlot` returned `"__proto__"`, `listSlotNames(slotStorage).includes("__proto__")` is true, and `loadSlot(slotStorage, "__proto__")` matches `slotScenario` through `canonical`.
   - After the slot assertions, write the literal storage key `physics-playground.slots` with `"{not json"` into `slotStorage` and assert `listSlotNames(slotStorage)` throws; then write `"[]"` into the same key and assert `listSlotNames(slotStorage)` throws. Overwrite the fixture only after the save, list, load and blank-name slot assertions that need valid data.
10. `docs/scenarios.md` - in the Exporting and importing section change `next ids` to `next id`. In the Replay section state the canvas-size condition, for example `**Replay** rebuilds the active scenario from its seed and preset at the canvas size, reapplies the recorded events at their ticks up to the scenario's tick, and leaves the same positions, tick, body, particle and constraint counts.` Keep the rest of the Replay section unchanged.

**Callers / wiring to update:**
- `check.mjs:72-78` - replace the unknown-event message-prefix check with the throw-only `expectThrow` call.
- `check.mjs:135-146` - change `expectThrow` to the two-argument throw-only helper before its first call.
- `check.mjs:182-218` - replace the field permutations and message checks with the three representative throw-only assertions.
- `check.mjs:240-241` - change the slot error calls to the two-argument helper.
- `js/world.js` `validateBody` - called by `deserializeWorld` through `data.bodies.forEach(validateBody)`; no caller signature changes.
- `js/scenarios.js` `saveSlot` - called by `check.mjs` and by the Save click listener in `js/app.js`; no caller signature changes.
- `js/app.js` `mountApp` - called by `js/main.js`; the hook contract and returned `update(world)` function do not change.

**Config / schema / migrations:**
- none.
- Retained records and their named consumer/owner: the existing saved-slot record in `localStorage` key `physics-playground.slots` remains the only stored record, read by `listSlotNames` and `loadSlot` in `js/scenarios.js` for the Slot list and Load control. No record, field, log or receipt is added.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: throw-only `expectThrow`, representative bad-version/bad-shape/bad-paused assertions, inline coverage additions and own-property slot assertion.
- `js/world.js` - changed: `validateBody` requires a finite-number `density` beside `radius`.
- `js/scenarios.js` - changed: `saveSlot` writes the trimmed name as an own enumerable property.
- `js/app.js` - changed: storage read inside the mount guard, wrapped Export error line and corrected header comment.
- `docs/scenarios.md` - changed: singular `next id` and Replay canvas-size condition.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Do not add any test function to `check.mjs`; every added assertion stays inline in the existing script (REPO-RULES §3a). Do not add message-fragment or exact-error-text assertions, DTO field-validation matrices or further error-branch permutations.
- Do not remove existing meaningful round-trip, slot or replay equality assertions while trimming validation checks.
- Do not add a second body maker, a second storage path, a second slot store, a storage fallback or any recovery logic when `window.localStorage` throws. A storage throw shows the error line and leaves the control wiring complete.
- Do not change the scenario format version, field list, storage key, replay record shape, slot API signatures or mount hooks.
- Do not add body-id uniqueness, event-order validation, legacy-format support or other behavior from the accepted no-action list.
- Keep `js/world.js` and `js/scenarios.js` DOM-free; all asset paths stay relative; all randomness stays in `js/rng.js`; fixed ticks remain unchanged.
- Do not write plan identifiers, survey finding numbers, dates or history into `docs/` pages or source comments.

**Tests:**
- New/changed/deleted test functions: none added, none deleted. `check.mjs` is changed inline only: throw-only `expectThrow` and unknown-event check, three representative validation assertions, coverage for playing envelope, direct serialization isolation, event stamped at `targetTick`, unshared replayed event objects, own-property `__proto__` slot, corrupt slot JSON and non-object slot data (REPO-RULES §3a; 0 new test functions).
- Fast gate: `node check.mjs`; `node --check` for `check.mjs` and each `js/` file (`js/app.js`, `js/bodies.js`, `js/cloth.js`, `js/events.js`, `js/main.js`, `js/render.js`, `js/rng.js`, `js/scenarios.js`, `js/vec2.js`, `js/world.js`); `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load gate, because `js/world.js`, `js/scenarios.js` and `js/app.js` changed. Run it once by the phase implementer against the local static server at the configured `base_url` port (`8911` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json`) under the `toy-physics-serve` lock, capture the server's own PID, confirm the counters move at desktop width and phone width with zero console errors, inspect both screenshots, then stop only that server process and confirm the port no longer listens before releasing the lock. No agent-generation gate.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required.
- Not required - automated phase gates prove acceptance.

**Completion checklist (gate):**
- [ ] Gate level requirements for `standard` from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `check.mjs` has no message-fragment assertion, no field-validation permutation beyond the three representative throw-only cases, and all added coverage is inline with 0 new test functions.
- [ ] `js/world.js` rejects a body whose `density` is missing or not a finite number while valid serialized bodies round trip.
- [ ] Export failure writes `error.message` to `#scenario-error` and success clears it only after the download; a storage read failure at mount writes the error line while the remaining controls still wire.
- [ ] A slot named `__proto__` saves, lists and loads.
- [ ] `docs/scenarios.md` states `next id` and the Replay canvas-size condition, and the `js/app.js` header comment matches the Pause button behavior.
- [ ] Named checks pass (`node check.mjs`, `node --check` on every `js/` file and `check.mjs`, `python3 -m py_compile serve.py`, `git diff --check`).
- [ ] Browser load gate passes once at desktop and phone widths with zero console errors and its own server stopped; test budget respected with 0 new test functions in the receipt.
- [ ] The named `docs/` page is updated in this change, none is stale or wrong, and none refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; no separate acceptance evidence is required.
- [ ] On passing evidence: compress this file into `phases/done/P4-survey-remediation.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: leave the next `UT` row `ready` and report it, because it has no phase document.

**Exit:** survey findings 1 to 7 are fixed with a clean fast gate, browser load gate evidence at desktop and phone widths, and the P4 contract compressed to `phases/done/P4-survey-remediation.md`.
