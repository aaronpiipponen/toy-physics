## Phase E4r2 - Declare pressed state on the paused path

**Status:** active.
**Depends on:** E2 (`phases/done/E2-responsive-layout-and-accessibility.md`), which landed the `hooks.initialPaused` reduced-motion start in `js/app.js` and `js/main.js`. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md`.
**Scope:** `js/app.js` only, and a declaration only. State in a comment at the paused-state code that the paused flag, the Pause button label and `aria-pressed` change together on the one paused path. No behaviour, attribute, markup or style change joins this phase. E4 stays held behind this phase and is re-detailed after it lands.
**Gate level:** minimal - a comment-only edit with no runtime effect, following the E4r precedent (`phases/done/E4r-check-script-blocks-independent.md`).
**Simplicity statement:** no setter is built and no attribute is written in this phase, because the pressed-state writes belong to E4 on this branch and to the single `applyPaused` helper at the release merge. This phase only records, at the code E4 will edit, that the three paused-state faces change together. Nothing else is handled.

**Current state (verified):**
- `js/app.js:13-19` - `let paused = hooks.initialPaused;` starts the flag from the hook, line 14 writes the `Play` label when paused, the click listener flips `paused`, writes the label and calls `hooks.onTogglePause(paused)`. No code sets `aria-pressed`, and no comment states that the flag, the label and the pressed value move together.
- `js/app.js:4` - `mountApp(document, hooks)` returns the counter `update` function. There is no `setPaused` return and no `applyPaused` helper on this branch. Those arrive at the release merge from plan-d D2r, where `applyPaused` already sets the flag and the label.
- `js/main.js:18-29` - `startsPaused` reads `prefers-reduced-motion: reduce` once and reaches `mountApp` as `initialPaused`, so the mount face of the paused state already flows through the flag at `js/app.js:13`.
- `phases/E4-grouped-panel-and-visible-control-states.md:23` - the held E4 build plan adds `pauseButton.setAttribute("aria-pressed", String(paused));` at the mount site after line 14 and inside the click listener. This phase changes no part of that plan. E4 is re-detailed after this declaration lands.

**Read first (do not invent):**
- `js/app.js` - `mountApp(document, hooks)` and the paused flag, label and click handling at lines 13 to 19.
- `phases/E4-grouped-panel-and-visible-control-states.md` step 2 - the mount and toggle sites where E4 sets `aria-pressed` on this branch.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md` - the one paused-state path both branches converge on at the release merge, and the merge step that collapses the duplicate site visits into `applyPaused`.

**Build plan:**
1. `js/app.js`, `mountApp` - add one comment line directly above the `let paused = hooks.initialPaused;` line (line 13), stating the contract in present-tense form: `// The paused flag, the Pause button label and its aria-pressed value change together.` No code line changes, and the comment names the attribute so the E4 edit and the release merge read the intent at the site they edit.
2. No other edit. The mount label write, the click listener, `hooks.onTogglePause(paused)` and the Reset wiring stay byte-identical. `index.html` and `style.css` stay untouched: the grouped panel, the pressed-state style rule and the element rule belong to E4 as scoped, and the merge keeps the `button, select, input` element rule covering all three kinds.

**Callers / wiring to update:**
- None. A comment changes no caller, and `js/main.js` passes `initialPaused` exactly as today.

**Config / schema / migrations:**
- None.
- Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: one comment line above the paused flag declaring that the flag, the Pause label and `aria-pressed` change together.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No `aria-pressed` write, setter, helper or refactor joins this phase. E4 sets the attribute at its mount and toggle sites on this branch, and at the release merge the duplicate site visits collapse into plan-d's `applyPaused`, called at mount with `initialPaused`, on toggle, and by `setPaused`.
- No markup or style change, and no restructure of the other branch's panel. The sibling `#scenario-message` output and the `scenarios` group live on plan-d and stay there.
- No build step, backend, dependency or external asset, and no absolute asset path.
- The comment contains no plan or phase identifier and no backstory. It states the present contract only.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test: a comment has no observable behaviour, and `check.mjs` has no test functions to adapt.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`. Changed-file reread confirms the comment sits directly above the paused flag line and no code line moved.
- Conditional gates: none. The edit is comment-only inside a `js/` module, so no runtime surface changes and the browser load gate does not run for this phase.
- Slow gate: none.

**Acceptance test:**
- **Executor:** agent.
- Reread `js/app.js` and confirm the comment line sits directly above `let paused = hooks.initialPaused;`, reads exactly as specified in build step 1, and names no plan or phase.
- Run the fast gate and confirm `node check.mjs` prints `ok` and every check passes.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `js/app.js` carries the one-line declaration directly above the paused flag line, with no code line changed.
- [ ] No attribute write, markup, style, config or docs change joins this phase.
- [ ] Test budget respected (REPO-RULES section 3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate passes. Conditional and slow gates: none, for the reasons stated under Tests.
- [ ] Safety commit on branch `plan-e` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E4r2-declare-pressed-state-on-the-paused-path.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `js/app.js` declares at the paused flag that the flag, the Pause label and `aria-pressed` change together on the one paused path, E4 can then set the attribute at its mount and toggle sites against that declaration, and the release merge collapses those sites into `applyPaused` with no behaviour difference between the branches.
