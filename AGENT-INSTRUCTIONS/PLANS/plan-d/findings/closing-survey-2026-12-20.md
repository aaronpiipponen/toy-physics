# Closing survey note - plan-d (2026-12-20)

Scope surveyed: branch `plan-d` at `cd6a603` plus the survey text-fix commit `4bd9f6f`
(`main..HEAD` touches `check.mjs`, `docs/scenarios.md`, `index.html`, `js/app.js`,
`js/main.js`, `js/scenarios.js`, `js/world.js`, `style.css`) against `docs/requirements.md`
items 13, 43 to 56 and 67, the frozen D1/D2r/D2/D3 contracts, and this plan's part of the
repository rules.

Method: three read-only `ops-scout` area passes (scenarios/replay/serialization seam; panel and
state wiring; tests and docs), then one read-only `ops-scout` cross-check of every finding against
files and commands. The orchestrator ran the final browser load, applied the small documentation
and comment fixes, and wrote this note from the saved returns.

## Verification run by the orchestrator

- After the text fixes (`4bd9f6f`): `node check.mjs` prints `ok`; `node --check js/scenarios.js`
  and `node --check js/world.js` pass; `git diff --check` is clean; changed files were reread.
- The cross-check scout ran `node check.mjs`, `node --check` on every `js/*.js` file and
  `check.mjs`, and `git diff --check` at `cd6a603`; all passed.
- Final browser load of the plan-d root on an own `python3 serve.py --port 8913` under
  `toy-physics-serve` (port 8912 was held by another worktree's listener and was left untouched;
  own PID 2347706 was stopped and the lock released): desktop 1280x800 and phone 390x844, zero
  console or page errors. Animation advanced, opening counts showed 3 bodies, 60 particles and
  104 constraints, Cloth drape showed 0 bodies, 96 particles and 172 constraints, Pause froze the
  tick and switched to Play with `aria-pressed="true"`, Save and Load round-tripped a paused named
  slot, Export downloaded `scenario.json` with version 1, seed, tick, nextId, settings, particles,
  constraints with endpoint ids and rest lengths, bodies and paused state and without
  `grab`/`recordedEvents`, Reset returned selected Cloth drape to tick zero, Replay after Load
  showed `replay needs a Reset first`, Reset then Replay cleared the notice, an invalid settings
  import showed `invalid scenario: settings must carry numeric gravityY, damping and
  constraintIterations`, the header height and canvas rectangle stayed unchanged, the notice
  stayed fully visible at phone width, there was one readout and no horizontal scroll. Screenshots
  at `/tmp/opencode/plan-d-survey-desktop.png` and `/tmp/opencode/plan-d-survey-phone.png`.

## In-scope findings and dispositions

The cross-check found no functional defect in the preset builds, serialization seam, slot storage,
replay ordering, paused-state restore, panel hooks or readout wiring. The D1/D2r/D2/D3 contracts
hold.

Four small documentation and comment fixes were applied directly in `4bd9f6f`; no remediation phase
was needed:

1. `docs/scenarios.md:27` said Replay uses a "saved seed"; Replay uses the live world seed in its
   transient record. Reworded to "from its seed".
2. `docs/scenarios.md:33` said counters update after actions and each simulation tick; the frame
   calls `controls.update(world)` every frame, including while paused. Reworded to "update on every
   frame, including while paused".
3. `js/scenarios.js:7` opened the `PRESETS` constant doc comment with the imperative "Return" and
   called the name a display name. Reworded to a noun phrase naming the preset name.
4. `js/world.js:12` called `SEED` the seed of the opening scene, while every preset build uses it.
   Reworded to "Fixed seed for preset scenes".

## User-review items

1. **Pre-existing layout and accessibility gaps (items 38, 64, 65).** Controls inherit a computed
   height below 40 px; the full-width `.hud` does not meet the panel-width limits; `display:
   contents` on the readout and panel groups removes visible group boxes and can drop labelled
   group semantics for assistive technology; no frame-rate counter exists in the readout (items 37
   and 60). These are starting-tree choices outside plan-d's scope and conflict with frozen D3
   readout/style wording. Recommendation: leave to the polish and interaction plans and the release
   merge.
2. **Pointer input event types (item 42).** `js/events.js` handles only `pin` and `unpin` on this
   branch; grab, move, release, add body, add cloth and erase arrive with the interaction plan.
   Replay already calls `applyEvent` generically. Recommendation: settle at the release merge.
3. **Frozen-contract conflict in `js/app.js:1`.** The shared design mandates the two-sentence
   header with the tools/toggles `aria-pressed` sentence, while the documentation style guide asks
   for one header sentence; tools and toggles arrive with the interaction plan. Recommendation:
   settle at the release merge or release documentation pass.
4. **Release-merge risks.** `js/world.js` requires numeric `radius` on every saved body, which
   needs revisiting when polygon rigid bodies land; saved scenarios recreate the generator from the
   seed and do not save RNG state, which matters if future stepping consumes randomness.
   Recommendation: reconcile at the release merge.
5. **Optional minor hardening, not observed as failures.** `js/main.js:82` revokes the export blob
   URL synchronously after click; import with no selected file would show a raw TypeError;
   `runScenarioAction` assumes a thrown value has `.message`; unbounded slot or version text in a
   notice can wrap beyond its reserved height; `check.mjs` two-build preset checks do not compare
   constraint counts. Recommendation: leave unless the user test finds a real failure; the browser
   test confirmed export, normal errors and stable notice layout.

## Out-of-scope observations for other plans

- Slot/export/import/readout UI paths have no headless coverage because `check.mjs` is DOM-free and
  Node has no `localStorage`; the user test covers them in the browser.
- `docs/scenarios.md` preset paragraph at line 7 lists six presets in one long paragraph, and the
  omission wording at lines 21 and 23 is mandated by the D3 contract; both are style-guide notes
  for the release documentation pass.
- `js/main.js:1` header describes only the frame loop and entry point, not the scenario handlers
  the file also owns.
- `docs/requirements.md` item 42 names pointer event types delivered by the interaction plan;
  `js/bodies.js` and `js/render.js` retain other plans' seams.
