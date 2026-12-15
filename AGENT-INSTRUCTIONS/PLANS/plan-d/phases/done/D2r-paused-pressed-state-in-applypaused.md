## Phase D2r - Paused pressed state in applyPaused

**Status:** active.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`), which landed `mountApp` returning `{ update, setPaused }` with one local `applyPaused` helper. Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md`.
**Scope:** `js/app.js` only. Add the `aria-pressed` set to the existing `applyPaused` helper and call `applyPaused(Boolean(hooks.initialPaused))` at mount. Nothing else changes in `js/app.js`, and no other file changes.
**Gate level:** standard - the Pause button gains an observable attribute value and the mount path gains its first paused-state application. No durable state, config, security seam or simulation change.
**Simplicity statement:** the pressed value rides on the path that already sets the paused flag and the Pause label, so no second setter, no per-site attribute writes and no style rule join this phase. The `[aria-pressed="true"]` style rule arrives with plan-e E4 and reaches this branch at the release merge. A missing `hooks.initialPaused` reads as false through `Boolean(...)`, which matches the absent-hook case on this branch.

**Current state (verified):**
- `js/app.js:21-25` - `let paused = false;` and `applyPaused(nextPaused)` sets `paused` and `pauseButton.textContent` (`"Play"` when paused, else `"Pause"`). No code sets `aria-pressed`, and no mount-time call applies a paused value.
- `js/app.js:26-29` - the Pause click handler calls `applyPaused(!paused)` and then `hooks.onTogglePause(paused)`.
- `js/app.js:101-104` - `setPaused(nextPaused)` calls `applyPaused(nextPaused)` without the hook, and `mountApp` returns `{ update, setPaused }`.
- `js/main.js:28,52-91` - the frame loop flag `paused` starts at false, and the sole `mountApp(document, hooks)` caller passes no `initialPaused` hook. `applyLoadedWorld` at `js/main.js:33-38` reaches the app state through `setPaused(pausedState)`.
- `index.html:38` - the Pause button is `<button id="pause-button" type="button">Pause</button>` and sits outside the `scenarios` group, beside `#scenario-message` at `index.html:37`. This phase changes no markup.

**Read first (do not invent):**
- `js/app.js` - `mountApp(document, hooks)`, the `applyPaused` helper, the Pause click listener and `setPaused`.
- `js/main.js` - the hooks object passed to `mountApp` and the `applyLoadedWorld` restore path through `setPaused`.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md` - the one paused-state path both branches converge on at the release merge.

**Build plan:**
1. `js/app.js`, `applyPaused` - add one line after the `pauseButton.textContent` assignment: `pauseButton.setAttribute("aria-pressed", String(paused));`. The helper then sets the flag, the label and `aria-pressed` together, with `aria-pressed` true exactly when paused. The Pause click handler and `setPaused` keep calling the helper exactly as they do today, and neither gains an attribute write of its own.
2. `js/app.js`, `mountApp` - call `applyPaused(Boolean(hooks.initialPaused));` immediately after the `applyPaused` function definition, before the Pause click listener registration. `Boolean(hooks.initialPaused)` is false when the hook is absent, so this branch mounts unpaused exactly as today, and a caller that passes `initialPaused: true` mounts paused with label and `aria-pressed` in step at mount. No hook is added in `js/main.js`.
3. No other edit. `index.html`, `style.css`, `js/main.js` and every scenario handler stay untouched. Permanent docs stay untouched: `README.md` and `docs/requirements.md` name no `aria-pressed` value, so no page goes stale.

**Callers / wiring to update:**
- `js/app.js` Pause click listener (`js/app.js:26-29`) - unchanged code, reaches the new attribute through `applyPaused`.
- `js/app.js` `setPaused` (`js/app.js:101-103`), called by `applyLoadedWorld` in `js/main.js:36` on every load or import - unchanged code, reaches the new attribute through `applyPaused`, so a restored paused or playing state also restores `aria-pressed`.
- `js/main.js:52` - the sole `mountApp` caller. It passes no `initialPaused` hook and needs no change. The optional hook is read inside `mountApp`.

**Config / schema / migrations:**
- None. No config key, migration or schema change, and the saved scenario shape stays version 1 exactly as frozen in D2.
- Retained records: none. `aria-pressed` is a rendered attribute on the Pause button, recomputed by `applyPaused` on every paused-state change.

**Touched files:**
<!-- touched-files:start -->
- `js/app.js` - changed: `applyPaused` sets `aria-pressed` and mount applies `Boolean(hooks.initialPaused)`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- The `aria-pressed` write lives in `applyPaused` only. No site outside the helper sets the attribute, and `setPaused` and the click handler stay as they are.
- Mount reads `hooks.initialPaused` through `Boolean(...)`. Never a hard-coded false, because plan-e reduces motion through this hook and the merged tree must mount paused with the pressed state set.
- No style rule, markup change or partial from plan-e joins this phase. The pressed-state styling and the panel groups arrive at the release merge.
- No build step, backend, dependency or external asset, and no absolute asset path.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test: `check.mjs` runs DOM-free and cannot observe the Pause button attribute, and the attribute agreement across mount, toggle and load restore is proven by the browser measurements in the acceptance test.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because a `js/` module changes. Serve the root under the `toy-physics-serve` lock and stop only the server this session started, by its own PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock. At desktop width confirm the page loads with zero console errors, the counters move, and the Pause button reads `Pause` with `aria-pressed="false"`. Click Pause and confirm it reads `Play` with `aria-pressed="true"`. Click again and confirm `Pause` with `aria-pressed="false"`.
- Load-restore proof: click Pause so the page reads `Play`, save the scenario to a named slot, click Pause so it reads `Pause`, then Load the slot. Confirm the button reads `Play` with `aria-pressed="true"`, which proves the `setPaused` path through `applyLoadedWorld` carries the attribute. Confirm the counters keep moving after a further click returns the button to `Pause`.
- Confirm no horizontal scroll and no overlapping controls at desktop width and at phone width (390 by 844). The pressed background colour is not part of this proof: `style.css` on this branch has no `[aria-pressed="true"]` rule yet, and that rule arrives at the release merge.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` section 3a are satisfied.
- [ ] `applyPaused` is the only site that sets `aria-pressed`, alongside the flag and the label, with the value `String(paused)`.
- [ ] Mount calls `applyPaused(Boolean(hooks.initialPaused))`. With no `initialPaused` hook the page mounts unpaused, reading `Pause` with `aria-pressed="false"`.
- [ ] Toggle and load restore keep label and `aria-pressed` in step, measured in the browser, with zero console errors.
- [ ] No markup, style, hook wiring, saved-scenario shape or docs page changed.
- [ ] Test budget respected (REPO-RULES section 3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D2r-paused-pressed-state-in-applypaused.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the Pause button carries `aria-pressed` in step with its label and the paused flag on every path that changes paused state (mount from `hooks.initialPaused`, click toggle, and `setPaused` load or import restore), and this branch passes its gates with no plan-e code present.
