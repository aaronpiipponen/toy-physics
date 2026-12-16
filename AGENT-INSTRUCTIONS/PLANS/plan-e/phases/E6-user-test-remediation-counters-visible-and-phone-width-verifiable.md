## Phase E6 - User-test remediation: counters visible and phone width verifiable

**Status:** active (remediation of the UT run — problems P1 to P6 in
`user-stories/report.md`, treated as real and non-interactive).
**Depends on:** UT report `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md`;
frozen contracts E1 (`phases/done/E1-performance-counts-and-the-stress-preset.md`),
E2 and E5.
**Scope:** Make the two failed UT expectations verifiably hold on this plan's tree at
the configured `base_url`: the `step` and `fps` counters visible in the header next
to tick, bodies, particles and constraints, and the phone-width layout verified at
390 by 844. The product counters already exist in this tree (see Current state), so
the work is proof and run-setup hardening, not a new feature: a served-tree identity
preflight that fails loudly instead of letting evidence, or a UT run, proceed
against a foreign tree; a headless assertion that the counter ids and their wiring
stay present; and browser evidence at desktop width and at phone width from this
worktree's own server at the configured `base_url`. No product behavior changes
unless the verify-only step below proves a defect in this tree, in which case stop
and report it instead of patching beyond this scope.
**Gate level:** standard - bounded runtime behavior (the served page), no security,
data or cross-package contract risk; the browser-load conditional gate applies.
**Simplicity statement:** This phase adds no counter, no server feature and no
fallback. It does not kill, restart or route around a server it did not start, does
not change the configured port to dodge a bound port, and does not add a health
endpoint, a served-tree token or any retained record: one byte comparison of the
served `index.html` against the worktree file is the whole identity check. A
mismatch raises a loud stop for the orchestrator, the honest outcome for a port
held by another session.

**Current state (verified):**
- `index.html:11-18` - `section.panel-group[data-group="readout"]` holds six
  counters: `counter-tick`, `counter-step` (labelled `step`, unit `ms`),
  `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`.
  There is no Stats button in this tree.
- `js/app.js:7-35` - `mountApp(document, hooks)` reads all six ids (including
  `counter-step` and `counter-fps`) and returns
  `update(world, stepMs, frameRate)`, which writes `stepMs.toFixed(2)` and
  `Math.round(frameRate)`. `js/main.js:57` is the sole caller:
  `update(world, stepStats.stepMs, frameRate)`, with `frameRate` set from frame
  deltas at `js/main.js:46` and step samples recorded at `js/main.js:50-54`.
  The product path is live and complete; E1's frozen contract matches the tree.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json:3` - `base_url` is
  `http://127.0.0.1:8911/`; the file's comment (line 2) already requires the plan
  orchestrator to start `python3 serve.py --port 8911` from the plan worktree
  before `/user-test` and hold `toy-physics-serve` until handover.
- `serve.py:15-17` - serves the directory holding the script
  (`Path(__file__).resolve().parent`) on `127.0.0.1` with `ThreadingHTTPServer`;
  which tree a port serves is decided by which worktree's `serve.py` was started.
- Root cause of P1 to P4 (proven 2026-12-16, read-only): `curl http://127.0.0.1:8911/`
  returns a 3342-byte page with `section.readout` holding only tick, bodies,
  particles and constraints, plus tools/toggles/scenarios/camera groups and a
  `stats-button`. That is not this tree's `index.html`. `ss -ltnp` shows the 8911
  listener is `python3 serve.py --port 8911` (pid 147903) whose `/proc/<pid>/cwd`
  is the sibling plan-d worktree, `../plan-d/`. The UT tester therefore ran
  against plan-d's tree: no `step` or `fps` counter exists there to display, in
  either Stats state (P1, P2, P3, P4). The same foreign binding was recorded in
  `findings/survey-2026-12-16.md` ("port 8911 was bound by a foreign server in
  every phase and left untouched") and per-phase proofs E1 to E5 ran on free
  ports under the lock, so the configured `base_url` was never proven to serve
  this tree before the UT run.
- Root cause of P5 and P6 (proven from the report and current code): the tester
  browser viewport stayed fixed at 1280 by 720, so phone width was never
  rendered in the UT session. This is a tester-tool limitation, not a layout
  defect: `index.html:5` carries `width=device-width, initial-scale=1`,
  `style.css:20-35` lays `.hud` and `.panel-group` out as wrapping flex rows, and
  `style.css:49-52` keeps `.counter` at 15 px with `white-space: nowrap` (E2/E4/E5
  frozen contracts). No product change can resize the tester browser; the
  verifiable substitute is an agent-operated browser at a settable 390 by 844
  viewport against this tree.
- `check.mjs:87-132` - the headless check already reads `index.html` and asserts
  accessible names and panel-group labels, but asserts nothing about the counter
  ids or the `js/app.js` wiring, so a dropped `counter-step` or `counter-fps`
  would pass headless checks and fail only in a browser.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md` - P1 to P6 with exact
  steps, expected and actual; P1 to P4 are the counter failures, P5 and P6 the
  phone-width failures.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/responsive-layout/panel-holds-at-phone-width/B.md`
  - the five phone-width expectations the browser proof must check one by one.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url`, `locks`
  (`fleet`, `toy-physics-serve`) and the run-setup contract in its comment.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md:29-31` - the browser-load gate and the
  server lock rule: take `toy-physics-serve` before starting `serve.py`, stop
  only the PID your own `serve.py` returned, never kill by port or process name.
- `index.html`, `js/app.js`, `js/main.js`, `serve.py` - the counter markup, the
  `update(world, stepMs, frameRate)` wiring and the serve-what-script analogy
  above; do not rename any id or signature in this phase.
- `docs/requirements.md` items 37 (tick and frame-rate counters), 60 (frame-rate
  counter and catch-up cap), 64 (phone-width layout) and 65 (readable counter
  text) - the requirements this phase proves; no requirement text changes. The
  step-millisecond counter is stated in `README.md:38` and in E1's frozen
  contract, not in items 37 or 60.
- `AGENT-INSTRUCTIONS/LOCAL/workspace.json` - names the `toy-physics-serve`
  resource the lock calls below take and release.

**Build plan:**
1. `check.mjs` - add one assertion block after the panel-group block (after
   current line 132, before the final `console.log("ok")`), following the
   existing `readFileSync` pattern on the `html` already read at line 88. For
   each of `counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`,
   `counter-particles`, `counter-constraints`: throw an error naming the id when
   `index.html` lacks `id="<id>"`. Then read `js/app.js` from disk in the same
   block and throw naming the id when `getElementById("<id>")` is absent for any
   of the six. No other change to `check.mjs`; it stays a script, so this adds
   zero test functions.
2. `AGENT-INSTRUCTIONS/LOCAL/gates.md`, browser-load gate paragraph - load the
   `my-workflow` skill before editing (held-edit rule for `AGENT-INSTRUCTIONS/`
   outside `PLANS/`), then add the served-tree identity preflight to the
   browser-load gate text: before any browser evidence, fetch the page at the
   configured `base_url` and compare it byte-for-byte with the worktree's
   `index.html` (`curl -sS <base_url>` piped to `diff - <worktree>/index.html`,
   or an equivalent fetch); on mismatch, stop and report the bound port, the
   listener pid and its working directory - never kill it. The existing lock
   sentences in that paragraph stay word-for-word.
3. Verify-only product check (no edit expected), driven by the named proof
   script in the Acceptance test. Serve this worktree (Acceptance step 2) and
   open the page: confirm the counters line shows tick, step (two decimals,
   `ms`), fps, bodies, particles and constraints, that tick advances and fps is
   a non-zero whole number while running, and that Pause still toggles tick
   advance. If any of this fails on this tree at the configured `base_url`,
   stop and report the defect with the served HTML and console output; do not
   patch product code under this phase without returning to the advancer,
   because the proven root cause is the served tree, not the counters.

**Callers / wiring to update:**
- None in product code. `mountApp` (`js/app.js:7`) and its sole caller
  `update(world, stepStats.stepMs, frameRate)` (`js/main.js:57`) are unchanged.
  The only wiring change is procedural: the `gates.md` preflight in step 2 is
  the check every future browser gate and UT run setup performs before opening
  the page.

**Config / schema / migrations:**
- None. `base_url` in `user-test.json` does not change; no new keys, files,
  tables or migrations. Retained records: none. The two screenshots in step 4
  are phase evidence in the plan findings folder, read only by the reviewer and
  the UT retest; they are not product data and carry no consumer beyond that
  read.

**Touched files:**
<!-- touched-files:start -->
- `check.mjs` - changed: assert all six counter ids exist in `index.html` and are read in `js/app.js`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` - changed: add the served-tree identity preflight to the browser-load gate.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/e6-desktop.png` - created: desktop-width screenshot evidence at the configured `base_url`.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/e6-phone.png` - created: phone-width (390 by 844) screenshot evidence at the configured `base_url`.
- Adds: nothing (no migrations, generated files or configuration keys).
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT stop, kill, restart or signal any server this session did not start,
  by port, pid or name (`gates.md:31`). Read-only identification of the listener
  (`ss -ltnp`, `/proc/<pid>/cwd`, `curl`) is the only permitted contact with a
  foreign server.
- MUST NOT change `base_url`, the port in `user-test.json`, or any story URL to
  route around a bound port. If 8911 still serves a foreign tree at step 4,
  stop and return the blocker to the orchestrator, who coordinates the owner
  session; that coordination is outside this phase.
- MUST NOT edit `index.html`, `js/app.js`, `js/main.js`, `style.css`,
  `js/clock.js`, `serve.py` or `docs/requirements.md` unless step 3 proves a
  defect in this tree, and then only after returning to the advancer. No counter
  is added, renamed or restyled: the reference readout is the existing
  `.counter` row in the Counters group (`index.html:13-18`, `style.css:49-56`).
- MUST NOT edit the UT stories or `user-stories/report.md`; they are the
  evidence this phase answers. The UT retest is run by the orchestrator after
  this phase, not by the implementer.
- MUST NOT claim phone-width proof from a viewport that was not set. The proof
  mechanism is the named Playwright script in the Acceptance test; if
  `python3 -c "from playwright.sync_api import sync_playwright"` or its bundled
  Chromium fails to launch, report that exact error as the blocker with the
  desktop evidence attached; do not substitute the fixed-viewport tester
  browser or a CSS reading for the render.
- No build step, backend, dependency or external asset (hard invariant 1); every
  asset path stays relative. No timing assertion in any check (plan binding
  rule): the browser proof observes a non-zero fps and an advancing tick, never
  a duration or rate bound.

**Tests:**
- New/changed/deleted: `check.mjs` - one added assertion block (not a test
  function; the file is a script with no test framework): all six counter ids
  present in `index.html` and read via `getElementById` in `js/app.js`. Zero
  new test functions, so the REPO-RULES section 3a budget is respected with
  none spent. No test deleted.
- Fast gate: `node check.mjs`; `node --check` once per `js/` file;
  `python3 -m py_compile serve.py`; `git diff --check`. Plus re-read of the
  changed `gates.md` paragraph for accuracy (`git diff --check` covers
  whitespace).
- Conditional gates: browser load (this phase touches the served page and its
  gate text, and its acceptance is browser evidence). Agent generation: none.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- Numbered proof, all against the configured `base_url`
  (`http://127.0.0.1:8911/` from `user-test.json`), in this order:
  1. Take the lock with the `lock_take` tool: `resources=["toy-physics-serve"]`,
     `reason="E6 browser proof at the configured base_url"`. Probe `base_url`
     read-only (`curl -sS http://127.0.0.1:8911/`) and compare with this
     worktree's `index.html` (`diff - index.html`). On mismatch: stop, put the
     listener pid (`ss -ltnp`) and its working directory (`ls -l /proc/<pid>/cwd`)
     in the verification receipt (the implementer's return block; no receipt
     file exists or is created), release with `lock_release`
     `resource="toy-physics-serve"`, and return BLOCKED naming the foreign tree -
     do not start a second server and do not touch the foreign one.
  2. On match, or after the orchestrator has freed the port: start
     `python3 serve.py --port 8911` from this worktree root, record the pid the
     command returns, and re-probe: the served page must now diff clean against
     `./index.html`. This re-probe is the P1 to P4 fix proved, not assumed.
  3. Browser proof mechanism (exact, no choice left): write a disposable script
     at `/tmp/opencode/e6-proof.py` (outside the repository, never committed)
     using Python Playwright, which is installed with a bundled Chromium in this
     environment. The script, in order: `from playwright.sync_api import
     sync_playwright`; open `sync_playwright()` and
     `chromium = p.chromium.launch()`; create a page with
     `browser.new_page(viewport={"width": 1280, "height": 720})`; attach a
     console listener collecting messages of type `error`; `page.goto(
     "http://127.0.0.1:8911/")`; wait 3 seconds; read
     `page.inner_text("header.hud")` and the `counter-tick` text twice, 3
     seconds apart; `page.screenshot(path=
     "AGENT-INSTRUCTIONS/PLANS/plan-e/findings/e6-desktop.png")`. Then set the
     phone viewport with `page.set_viewport_size({"width": 390, "height": 844})`,
     reload, wait 3 seconds, and evaluate in the page: horizontal overflow as
     `document.scrollingElement.scrollWidth` compared with `window.innerWidth`;
     each `.counter`, `#pause-button` and `#reset-button` bounding box via
     `getBoundingClientRect()` (inside the 390 by 844 viewport, and no two
     counter boxes overlapping); the canvas box via
     `document.getElementById("scene").getBoundingClientRect()` (below the
     header and the largest box on the page); tick text twice, 3 seconds apart.
     Save `page.screenshot(path=
     "AGENT-INSTRUCTIONS/PLANS/plan-e/findings/e6-phone.png")`; close the
     browser. Print every measured value and the collected console errors; the
     implementer copies the printed values into the verification receipt.
  4. Pass conditions from the script output: at desktop width the header text
     contains `tick`, `step` with a decimal value followed by `ms`, `fps` with a
     non-zero whole number, `bodies`, `particles` and `constraints`; the tick
     value increased between the two reads; zero console errors. At phone width
     the five expectations from `panel-holds-at-phone-width/B.md` all hold:
     `scrollWidth` no wider than `innerWidth`; every counter box inside the
     viewport with no overlap; Pause and Reset boxes inside the viewport and
     not overlapping any counter; canvas below the header and the largest box;
     tick advanced between reads. Any failed condition is reported as measured,
     not rounded into a pass.
  5. Stop only the server pid recorded in step 2 (`kill <pid>` that exact pid;
     never by port or name), while still holding the lock, then release it with
     `lock_release` `resource="toy-physics-serve"`. Confirm no listener remains
     on 8911 from this session (`ss -ltnp` shows no 8911 entry, or no entry for
     the recorded pid if the orchestrator freed and re-served the port).
- The UT retest itself (re-running the stories against a correct server under
  the lock, per the `user-test.json` comment) is the orchestrator's step after
  this phase passes review, not part of this acceptance test.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `check.mjs` fails loudly when a counter id is dropped from `index.html` or
      from the `js/app.js` wiring, and passes on the current tree.
- [ ] The `gates.md` browser-load gate carries the served-tree identity
      preflight, and the preflight was actually run (receipt records the diff
      result and, if mismatched, the foreign pid and working directory).
- [ ] Browser evidence at the configured `base_url`: desktop screenshot shows
      all six counters including step and fps; phone-width (390 by 844) checks
      pass item by item with `findings/e6-phone.png` saved.
- [ ] No foreign server was stopped or signalled; only this session's own
      `serve.py` pid was stopped, under the lock, and the lock is released.
- [ ] Named tests pass.
- [ ] Test budget respected (REPO-RULES §3a); receipt reports functions added/deleted. Any line counts are observations, not gates.
- [ ] Fast phase gate and justified affected conditional gates from `AGENT-INSTRUCTIONS/BUILDING/VERIFICATION-COMMITS-DEPLOY.md` §1 pass; slow gates ran once by named owner.
- [ ] The named `docs/` pages are updated in this change, none is stale or wrong, and none refers to a plan. (No `docs/` page changes: product behavior is
      unchanged; `README.md:38` already describes the step and fps counters, and
      `docs/requirements.md` items 37, 60, 64 and 65 state the tick, frame-rate
      and phone-width behavior this phase proves.)
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists; acceptance test has passing evidence only when separate acceptance was required.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: promote the next phase and detail it, unless
  the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no
  phase document.

**Exit:** At the configured `base_url`, the header shows tick, step, fps, bodies,
particles and constraints from this worktree's server, the phone-width layout is
proven at 390 by 844 with screenshots saved, the browser-load gate refuses
evidence from a foreign tree, and the orchestrator can re-run the UT stories
against a server proven to serve plan-e.
