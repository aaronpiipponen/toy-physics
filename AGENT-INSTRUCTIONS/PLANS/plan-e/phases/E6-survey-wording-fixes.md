## Phase E6 - Survey wording fixes

**Status:** active.
**Depends on:** E3 (`phases/done/E3-documentation-and-release-polish.md`) and the closing survey note (`findings/survey-2026-12-16.md`, confirmed defects 1 to 3).
**Scope:** three wording corrections only. The comment at `check.mjs:39-42` loses its merge-state assertion, and the two README statements at `README.md:24` and `README.md:32` become accurate against the current code. No behaviour, assertion, import or ordering change.
**Gate level:** minimal - comment and prose text only, with no runtime, UI or test behaviour change.
**Simplicity statement:** Nothing is added. The phase deletes no code and adds no check, record or helper. It does not run a further survey after the fix, because the fix is three checked wording corrections in permanent text (`findings/survey-2026-12-16.md:50-52`).

**Current state (verified):**
- `check.mjs:39-42` - the four line comment before the clock batching block reads "The clock batching, catch-up cap and rolling mean blocks below, and the accessible-name block after them, are independent and merge-ready. Each block reads only the imports, the snapshot helper above, and the worlds, clocks and values it creates for itself."
- `check.mjs:1` - header "Headless deterministic check for the opening world state." Imports at lines 2 to 7, `snapshot(world)` at line 9, final `console.log("ok");` at line 108. None of these change.
- `README.md:24` - "Open the printed URL in a browser. The playground loads the opening scene on the canvas beside the control panel, and the counters in the panel start counting." The sentence states counting without the reduced-motion qualification.
- `js/main.js:18-19` - `startsPaused` is `matchMedia("(prefers-reduced-motion: reduce)").matches`, and `paused` starts at that value. `js/main.js:58-64` advances the clock only when `!paused`, so the tick counter holds at 0 under reduced motion until the Play button runs the simulation. `js/app.js:14-16` shows the Play label and `aria-pressed` state for the paused start.
- `README.md:36` - already states that a browser with `prefers-reduced-motion: reduce` loads the page in the stopped state. This phase qualifies line 24 so the two statements agree, and does not reword line 36.
- `README.md:32` - "The check prints `ok` and exits with status 0 when the opening world replays to identical positions, the fixed tick clock gives identical ticks under two elapsed time batchings, and every control in `index.html` carries an accessible name." The sentence omits two blocks that `check.mjs` runs.
- `check.mjs:69-79` - the catch-up cap block runs `advanceClock` with 0.25 seconds and asserts the run count equals `MAX_CATCHUP_TICKS` and the leftover accumulator is below `FIXED_DT`. `js/clock.js:5` sets `MAX_CATCHUP_TICKS = 5` and `js/clock.js:16` clears an accumulator at or above one tick after the cap.
- `check.mjs:81-89` - the rolling mean block feeds `recordStepMs` 60 samples of 1 and then one sample of 61, and asserts the mean over the last 60 samples. `js/clock.js:20-23` states and applies the last 60 samples.

**Read first (do not invent):**
- `findings/survey-2026-12-16.md:37-52` - the three confirmed defects and the no-further-survey stop rule.
- `check.mjs:39-42` - the exact comment text to replace, plus lines 1, 2 to 7, 9 and 108 as the unchanged anchors around it.
- `README.md:19-38` - the run steps, the reduced-motion statement at line 36, and the check description at line 32, so the replacements fit the surrounding prose.
- `js/main.js:18-19` and `js/main.js:58-64` - the paused start and the gated clock advance behind the line 24 qualification.
- `js/clock.js:5`, `js/clock.js:16` and `js/clock.js:20-28` - the cap value, the leftover clearing and the 60 sample rolling mean behind the line 32 completion.
- `check.mjs:69-89` - the two blocks the completed line 32 sentence names.

**Build plan:**
1. `check.mjs`, the comment at lines 39 to 42 - replace the four lines with exactly these three lines, and change nothing else in the file:
   ```js
   // The clock batching, catch-up cap and rolling mean blocks below, and the
   // accessible-name block after them, each read only the imports, the snapshot
   // helper above, and the worlds, clocks and values the block creates for itself.
   ```
   The replacement drops "are independent and merge-ready" and keeps the descriptive second part as the sentence content. No assertion, import, statement or ordering change. The word "merge-ready" and the phrase "independent and" must not remain anywhere in the file.
2. `README.md:24` - replace "Open the printed URL in a browser. The playground loads the opening scene on the canvas beside the control panel, and the counters in the panel start counting." with exactly:
   "Open the printed URL in a browser. The playground loads the opening scene on the canvas beside the control panel, and the counters in the panel start counting. A browser with `prefers-reduced-motion: reduce` loads the page stopped, so the tick counter holds at 0 until the Play button starts the simulation."
   The third sentence carries the qualification in the same terms as `README.md:36`. No other sentence in the section changes.
3. `README.md:32` - replace "Run `node check.mjs` from the repository root. The check prints `ok` and exits with status 0 when the opening world replays to identical positions, the fixed tick clock gives identical ticks under two elapsed time batchings, and every control in `index.html` carries an accessible name." with exactly:
   "Run `node check.mjs` from the repository root. The check prints `ok` and exits with status 0 when the opening world replays to identical positions, the fixed tick clock gives identical ticks under two elapsed time batchings, the catch-up cap runs at most five ticks in one frame and clears leftover time at or above one tick, the rolling mean of step times covers the last 60 samples, and every control in `index.html` carries an accessible name."
   The two added clauses name the blocks at `check.mjs:69-79` and `check.mjs:81-89` in the list the sentence already carries. No other sentence in the section changes.
4. Before editing `README.md`, run `AGENT-INSTRUCTIONS/TOOLS/humanized README.md` and keep any paragraph that tool reports as humanized unchanged unless the replacement above already names that paragraph. The three replacements above are the only README edits this phase authorizes, so a reporting hit on lines 24 or 32 is expected and the replacement still applies. A hit on any other paragraph means the edit has strayed, and the phase stops to report it.
5. Docs pages: no page under `docs/` is created, updated or deleted. `docs/requirements.md` and `docs/cloth.md` need no change, because no behaviour they state changes.

**Callers / wiring to update:**
- None. No symbol, signature, import, export, route, control or module changes. `check.mjs` is altered in comment text only, and `README.md` in prose only.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. This phase retains no field, payload, log or receipt.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: the comment at lines 39 to 42 becomes a purely descriptive sentence with no merge-state assertion
- `README.md` - changed: line 24 gains the reduced-motion qualification, and line 32 gains the catch-up cap and rolling mean clauses
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT change any assertion, import, statement, ordering or output of `check.mjs`. The diff in `check.mjs` is comment text only.
- MUST NOT assert merge state, branch state, independence as a merge property, or readiness for a merge anywhere in the new comment.
- MUST NOT change behaviour in `js/`, `index.html`, `style.css` or `serve.py`. None of those files is touched.
- MUST NOT add a test, a finding note or a delta survey for this phase. The cleanup loop stop rule for small checked one-line fixes applies (`findings/survey-2026-12-16.md:50-52`).
- MUST NOT use plan ids, history or survey language in the replacement prose. The new comment and sentences describe current behaviour only.
- MUST NOT touch `README.md:36`. Its reduced-motion statement is accurate as written and is the wording the line 24 qualification follows.

**Tests:**
- New/changed/deleted: none. Zero new test functions and zero changed test functions, within REPO-RULES §3a. The existing `check.mjs` assertions run unchanged and prove the comment edit altered no execution path.
- Fast gate: `node check.mjs` prints `ok` with exit status 0. `node --check check.mjs` passes. Re-read the changed lines in `check.mjs` and `README.md` for accuracy, and run `git diff --check` plus a read of the full diff to confirm the `check.mjs` diff is comment text only. The documentation-only part of the gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md` and the syntax check together cover this phase. The `js/` scoped fast gate commands (`node --check js/main.js`, `python3 -m py_compile serve.py`) do not apply, because no `js/` file and no Python file changes.
- Conditional gates: none. The browser load gate does not apply because the page, no `js/` module, the stylesheet and the server are unchanged, and `README.md` and `check.mjs` are not loaded by the page. The agent generation gate does not apply because no agent material changes.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - automated phase gates prove acceptance.
- Not required - automated phase gates prove acceptance. The gates above show `node check.mjs` still prints `ok`, and the diff read shows three wording changes and nothing else.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a for `minimal` are satisfied: changed files re-read for accuracy, and the links and paths in the changed prose checked.
- [ ] `check.mjs` lines 39 to 41 match the replacement in step 1 exactly, the phrases "merge-ready" and "independent and" appear nowhere in `check.mjs`, and the `check.mjs` diff contains no non-comment line.
- [ ] `README.md:24` matches the replacement in step 2 exactly, and `README.md:32` matches the replacement in step 3 exactly.
- [ ] Named tests pass: `node check.mjs` prints `ok`, `node --check check.mjs` passes, and `git diff --check` passes.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added, changed or deleted. The receipt reports functions added and deleted as 0 and 0.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass. No conditional gate applies, for the reasons in Tests. Slow gates: none.
- [ ] The named docs pages are updated in this change: no `docs/` page changes, and `README.md` carries the two corrected statements. Nothing in `README.md` refers to a plan.
- [ ] No delta survey runs after this phase.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists. Separate acceptance is not required, so no acceptance evidence beyond the gates applies.
- [ ] On passing evidence: compress this file into `phases/done/E6-survey-wording-fixes.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is `SV`, a cleanup row that is never detailed. Promote nothing and detail nothing. Report the next unit as the closing survey under the cleanup stage.

**Exit:** `check.mjs` carries a purely descriptive comment with no merge-state assertion and unchanged assertions, `README.md:24` qualifies the counting start for the reduced-motion paused start, and `README.md:32` names the catch-up cap and rolling mean blocks. Behaviour is identical.
