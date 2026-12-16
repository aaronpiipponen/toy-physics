## Phase E6r - Declare one readout region

**Status:** active.
**Depends on:** E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`) and E5 (`phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`), both done on this branch. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`.
**Scope:** declaration only. Add one comment at the counter update in `js/app.js` stating that the readout group holds the single set of counter outputs and that `update` writes each counter quantity once. No behaviour, markup, style, selector or signature change. This phase sits directly before held phase E6, which returns to `planned` and is re-detailed after this phase lands.
**Gate level:** minimal - one JS comment with no runtime effect.
**Simplicity statement:** Nothing is added beyond the comment. The phase deletes no code, adds no check, record or helper, and does not create the counterpart plan's button or outputs. The release merge collapse described in the shared design is release work, not this phase.

**Current state (verified):**
- `index.html:11-19` - `section.panel-group[data-group=readout]` with `aria-label="Counters"` holds six outputs: `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles` and `counter-constraints`, each inside a `.counter` span.
- `index.html:20-24` - `section.panel-group[data-group=controls]` with `aria-label="Simulation controls"` holds `#pause-button` and `#reset-button` beside the `Simulation` label.
- `js/app.js:4` - `mountApp(document, hooks)` looks up the six counter outputs at `js/app.js:5-10` by the `counter-*` ids above and the two buttons at `js/app.js:11-12`.
- `js/app.js:26-33` - the returned `update(world, stepMs, frameRate)` writes `world.tick`, `stepMs`, `frameRate`, `world.bodies.length`, `world.particles.length` and `world.constraints.length` to those outputs, each once.
- `style.css:32-37` - the `.panel-group` rule carries the E5r declaration comment and applies to every group in the header sequence. `style.css:61-75` gives every `button` the element rule with `min-height: 40px`, and `style.css:77-81` gives the unpressed-button hover rule.
- No `#stats-*` output, no `#replay-button` and no second readout section exists on this branch. The counterpart plan's provisional readout writes `world.tick`, `world.bodies.length` and `world.particles.length` to `#stats-ticks`, `#stats-bodies` and `#stats-particles` on its own branch, per the shared design.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md` - the one readout region, the one update path, the replay button placement at the merge, and the release merge steps.
- `js/app.js:1-34` - the exact `mountApp` lookups, the E4r2 comment at line 13, and the `update` body the new comment sits above.
- `index.html:10-25` - the readout group, its six `counter-*` outputs and the Simulation controls group beside Pause and Reset.
- `style.css:32-43`, `style.css:70-81` - the panel-group declaration and the generic button rules the counterpart button takes by selector at the merge.
- `phases/done/E4r2-declare-pressed-state-on-the-paused-path.md` and `phases/done/E5r-declare-panel-group-rules-generic.md` - the declaration-only precedent this phase follows.

**Build plan:**
1. `js/app.js`, directly above `return function update(world, stepMs, frameRate) {` at line 26 - add exactly this one comment line, and change no other line in the file:
   ```js
   // The readout group holds the single set of counter outputs, and update writes each counter quantity once.
   ```
   The comment names the region and the single write per quantity. It names no plan, no counterpart output and no merge step.
2. Confirm by reading the diff that the only change in the working tree for this phase is that one comment line in `js/app.js`. No edit to `index.html`, `style.css`, `js/main.js`, `check.mjs`, `README.md` or any `docs/` page.
3. Docs pages: none created, updated or deleted. No behaviour changes, so `docs/requirements.md`, `docs/cloth.md` and `README.md` need no edit.

**Callers / wiring to update:**
- None. `mountApp(document, hooks)` and the returned `update(world, stepMs, frameRate)` keep their signatures, lookups and writes. The sole caller in `js/main.js` passes counters to `update` exactly as before.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. This phase retains no field, payload, log or receipt.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: one comment line above the returned `update` function stating the readout group holds the single set of counter outputs
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any executable line, lookup, write, attribute, markup, selector or rule value. The diff is one comment line only.
- MUST NOT add a counterpart `#stats-*` output, a `#replay-button`, a Simulation group copy or a second readout region on this branch. The counterpart work lands through its own plan and the release merge.
- MUST NOT write merge instructions, plan ids or counterpart ids into the comment or any permanent file. The comment states the present fact about this branch's readout group.
- MUST NOT touch held phase E6's file or scope. E6 returns to `planned` in the status table and is re-detailed after this phase lands.

**Tests:**
- New/changed/deleted: none. Zero new test functions and zero changed test functions, within REPO-RULES §3a. The comment alters no execution path, so no new test is justified.
- Fast gate: `node --check js/app.js`, `node check.mjs`, re-read `js/app.js` around the new comment, and `git diff --check` with a read of the full diff confirming the one-line comment-only change.
- Conditional gates: browser load, because a `js/` module changed (`AGENT-INSTRUCTIONS/LOCAL/gates.md`). Serve the root under the `toy-physics-serve` lock with a server this session starts, confirm the counters move with zero console errors at desktop width and at phone width, and stop only the server process this session started, by its own PID, while holding the lock. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Run the fast gate commands above and confirm `node check.mjs` prints `ok`.
- Take the `toy-physics-serve` lock, serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, open the page at desktop width and at phone width, and confirm the six counters in the readout group advance with zero console errors and no horizontal scroll or overlap. To observe the frame rate and step counters moving, let the opening scene run for a few seconds before reading them. Stop only the server process this session started, by its own PID, while holding the lock.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `minimal` are satisfied: changed file re-read for accuracy, and the diff read in full.
- [ ] `js/app.js` carries the one comment line from step 1 directly above the returned `update` function, and the diff contains no other line.
- [ ] No `#stats-*` output, `#replay-button` or second readout region exists on this branch after the phase.
- [ ] Named tests pass: `node --check js/app.js` passes, `node check.mjs` prints `ok`, and `git diff --check` passes.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added, changed or deleted. The receipt reports functions added and deleted as 0 and 0.
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] The named docs pages are updated in this change: no `docs/` page changes, because no behaviour changes, and nothing refers to a plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists, with the acceptance evidence above.
- [ ] On passing evidence: compress this file into `phases/done/E6r-declare-one-readout-region.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote held E6, re-detail it from current code, and hand it to implementation.

**Exit:** `js/app.js` declares at the `update` function that the readout group holds the single set of counter outputs with one write per quantity, and behaviour, markup and styling are identical to before.
