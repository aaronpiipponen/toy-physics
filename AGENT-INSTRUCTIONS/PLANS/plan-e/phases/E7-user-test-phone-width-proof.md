## Phase E7 - User-test phone-width proof

**Status:** active.
**Depends on:** E3 (`phases/done/E3-documentation-and-release-polish.md`), E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`), E5 (`phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`).
**Scope:** Close the two unverified user-test problems from `AGENT-INSTRUCTIONS/PLANS/plan-e/user-stories/report.md`: P1, story `layout/panel-holds-at-phone-width`, and P2, story `presentation/finished-presentation-at-both-widths`. Measure and screenshot-prove the page at 390 by 844 and at 960 by 540 with viewport-capable browser tooling, and fix any defect found in the one stylesheet rule that owns it. No other scope: no new feature, no headless test function, no permanent proof script, no change to simulation, counters logic or markup.
**Gate level:** standard - a bounded stylesheet and browser-proof phase with no security, data or cross-package contract change. Its conditional gate is the browser load gate, run at both widths.
**Simplicity statement:** This phase handles only the two named widths and the elements present in `index.html` today. Other viewport sizes, real-device touch behaviour and subjective taste judgement are out of scope and raise no code path here. The proof script is a throwaway file outside the repository and is not committed. A stylesheet rule with no measured defect is not edited.

**Current state (verified):**
- `index.html` - `header.hud` (`aria-label="Playground controls"`) holds `section.panel-group[data-group="readout"][aria-label="Counters"]` with six `span.counter` outputs (`counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`), then `section.panel-group[data-group="controls"][aria-label="Simulation controls"]` with `#pause-button` and `#reset-button`. Each section is led by `h2.panel-group-label` (`Counters`, `Simulation`). `main.stage` holds `canvas#scene`. The viewport meta tag is present (line 5).
- `style.css:20` - `.hud` is a column flex of `width: 25vw; max-width: 240px` with `gap: 8px` and `overflow-y: auto`. `style.css:107` - under `@media (max-width: 600px)`, `.hud` takes `width: 33vw` and padding `10px 8px`, and `.counter` takes `font-size: 12px` (base `.counter` at `style.css:52` is 15px with `white-space: nowrap`).
- `style.css:33` - `.panel-group` is a column flex with `gap: 8px`, adjacent groups separated by `margin-top: 8px`, `padding-top: 10px` and a top border. `style.css:45` - `.panel-group-label` is 12px, weight 600.
- `style.css:70` - `button, select, input` share `font: inherit` and `min-height: 40px`. `style.css:77` - the hover rule `button:hover:not([aria-pressed="true"]), select:hover, input:hover` gives background `#3a3d5c`. `style.css:83` - `[aria-pressed="true"]` gives background `#5a1e9c` and border `#a98ae0`. `:focus-visible` gives a 2px outline at `style.css:88`.
- `style.css:95` - `.stage` is `flex: 1; min-width: 0; min-height: 0` and `#scene` fills it at `width: 100%; height: 100%`. Body is a row flex (`style.css:12`) with margin 0.
- E4 frozen contract (`phases/done/E4-grouped-panel-and-visible-control-states.md`) - the panel holds at most one quarter of the viewport width at desktop width and one third at phone width, the canvas is the wider area, counters and labels stay at or above 12px, controls are at least 40px tall with at least 8px gaps, and no label or counter clips or wraps at phone width. E5 frozen contract (`phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`) - the hover background applies to an unpressed control and a pressed control keeps `#5a1e9c` while hovered. Both contracts were accepted without viewport-capable browser evidence at phone width, which this phase supplies.
- `docs/requirements.md` items 64, 65 and 69 - the layout holds at phone width with no overlapping controls and no horizontal scroll, counter text stays readable at both widths, and the page loads with zero console errors in a desktop browser and in a phone-size viewport.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - `base_url` is `http://127.0.0.1:8912/`, port 8912, and locks include `toy-physics-serve`.
- Tooling verified in this environment: Python Playwright (`import playwright` succeeds, executable at `~/.local/bin/playwright`) with Chromium builds in `~/.cache/ms-playwright`. The browser in the user test stayed fixed at 1280 by 720 with no viewport resize, which is the defect in the evidence, not in the page.

**Read first (do not invent):**
- `style.css:107` - the `@media (max-width: 600px)` block and the base rules at `style.css:20`, `style.css:33`, `style.css:52`, `style.css:70`, `style.css:77`, `style.css:83` and `style.css:95`. Every fix this phase may make lands in one of these rules. Read the whole file before touching any rule.
- `index.html` - the element ids and group labels listed in Current state. The proof script selects only these.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the browser load gate wording and the port and lock name. The lock sequence in Build plan step 1 copies these rules exactly.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E4-grouped-panel-and-visible-control-states.md` and `E5-finished-presentation-at-desktop-and-phone-width.md` - the fractions, sizes and colours the measurements check.

**Build plan:**
1. Serve the page under the lock, handling a pre-existing listener exactly as `gates.md` states:
   - Probe `http://127.0.0.1:8912/` with a short-timeout request first.
   - If the page answers, a server started before this session owns the port. Use it read-only for the whole proof. Do not start a second server, and never stop, kill or restart that listener.
   - If nothing answers, take `toy-physics-serve` with `lock_take`; when it reports a holder, queue with `lock_request` and wait with `lock_wait`. Hold the lock for the server lifetime. Start `python3 serve.py --port 8912` from the worktree root as a background shell job, record the PID that job returns, and confirm the page answers before continuing.
   - A server this session started is stopped only by that recorded PID, while the lock is held, at the end of step 5. Never kill by port, by process name or with `pkill`. Release the lock with `lock_release` after the stop. A pre-existing server is left running exactly as found.
2. Write a throwaway proof script at `/tmp/opencode/e7_proof.py` (outside the repository, not committed). It uses the Python Playwright sync API with headless Chromium, one fresh browser context per viewport so console state does not carry across widths: 390 by 844, then 960 by 540. For each width it opens `http://127.0.0.1:8912/`, collects `console` messages of type `error` and `pageerror` events, waits for `#counter-tick` to hold a value above 0, and records one JSON object per width to stdout with the measurements in step 3. It saves a full-viewport screenshot per width to `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E7-phone-390x844.png` and `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E7-desktop-960x540.png`.
3. Measure at each width, in page scope with `page.evaluate`, and print the values:
   - Viewport and scroll: `window.innerWidth` and `window.innerHeight` equal the set size. `document.scrollingElement.scrollWidth` is at most `window.innerWidth`, and no element box extends past the right edge of the viewport.
   - Panel fractions and scene dominance: the `.hud` bounding box width at most one third of 390 (130px) at phone width and at most one quarter of 960 (240px, also its `max-width`) at desktop width. The `.stage` (and `#scene`) bounding box is wider than the `.hud` box at both widths.
   - Overlap and clipping: bounding boxes of the two `h2.panel-group-label` elements, the six `.counter` spans and the two buttons pairwise overlap by zero area within the header. Every `.counter` satisfies `scrollWidth` at most `clientWidth` and `scrollHeight` at most `clientHeight`, so no counter text clips.
   - Grouped and labelled structure: two `section.panel-group` elements are present, both `h2.panel-group-label` texts (`Counters`, `Simulation`) are visible with nonzero boxes, and each section `aria-label` matches Current state.
   - Sizes and gaps: computed `font-size` of every `.counter` and `.panel-group-label` is at least 12px (12px exactly inside the media rule at phone width). Computed `min-height` of both buttons is 40px and each button bounding box height is at least 40px. Computed `gap` of `.hud` and of each `.panel-group` is 8px, and the measured vertical gap between stacked controls in a group is at least 8px.
   - Live counters: `#counter-tick` text read twice about 1.5 seconds apart increases, proving the simulation advances and the readout updates at that width.
   - Pressed state: click `#pause-button`. Its `aria-pressed` becomes `"true"`, its label becomes `Play`, and its computed `background-color` is `rgb(90, 30, 156)`. Click it again: `aria-pressed` leaves the true state and the label returns to `Pause`.
   - Hover state: hover the unpressed `#reset-button` with `page.hover`; its computed `background-color` is `rgb(58, 61, 92)` (`#3a3d5c`). Then press Pause again, hover the pressed button, and confirm its computed `background-color` is `rgb(90, 30, 156)`, the E5 rule.
   - Console: the collected error list for that width is empty.
4. Open both saved screenshots with the read tool and inspect them at full size. Confirm the panel grouping reads as labelled sections, the scene is the dominant area, no text clips or wraps, and no control overlaps another. Record in the receipt what each screenshot shows, with the measured values from step 3 beside any mismatch.
5. Fix any measured defect in the single stylesheet rule that owns it, and in no other place:
   - Panel fraction or phone padding defect: the `.hud` rule at `style.css:20` or its media-rule override at `style.css:108`.
   - Counter size or clipping defect: `.counter` at `style.css:52` or its media-rule override at `style.css:113`.
   - Control height or gap defect: the `button, select, input` rule at `style.css:70` or the gap on `.hud` / `.panel-group` at `style.css:24` and `style.css:36`.
   - Pressed or hover defect: `[aria-pressed="true"]` at `style.css:83` or the hover rule at `style.css:77`.
   - Scene dominance defect: `.stage` at `style.css:95`.
   After a fix, rerun the proof script once at the affected width (and at the other width when the rule is a base rule), replace that width screenshot, and stop only a server this session started, by its recorded PID, then release the lock if held.
6. Run the fast phase gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md`: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`. The browser load conditional gate is the proof in steps 2 to 5 itself, at both widths, run once per changed revision. If `style.css` was not changed, the proof ran on the delivered revision and is not rerun.

**Callers / wiring to update:**
- None. No production caller, import or wiring changes. The only runtime surface is the served page at `http://127.0.0.1:8912/`.

**Config / schema / migrations:**
- None: no config key, migration or schema change.
- Retained records and their named consumer/owner: none. The two screenshots live in the plan folder `findings/` as acceptance evidence for this phase and the UT milestone. The proof script and its JSON output are throwaway and are not retained in the repository.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed only if step 3 measures a defect: the one owning rule named in step 5. No edit when every measurement passes.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E7-phone-390x844.png` - created: full-viewport screenshot at 390 by 844.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E7-desktop-960x540.png` - created: full-viewport screenshot at 960 by 540.
- Adds: nothing (no migration, generated file or configuration key)
<!-- touched-files:end -->

**Rules / MUST NOT:**
- MUST NOT kill, stop or restart any server process this session did not start, by port, by name or with `pkill`. Stop only the PID recorded in step 1, while holding `toy-physics-serve`.
- MUST NOT add a test function to `check.mjs` or any other file. This phase is browser proof, not headless assertions, and adds zero test functions.
- MUST NOT commit the throwaway proof script or any measurement JSON. Screenshots are the only retained evidence.
- MUST NOT edit `index.html`, any `js/` module or simulation values. A defect fixed in markup or script is out of this phase scope and is reported to the orchestrator instead.
- MUST NOT edit a stylesheet rule with no measured defect, and MUST NOT change a value the E4 or E5 frozen contracts fix (panel fractions, 12px counter floor, 40px control height, 8px gaps, pressed `#5a1e9c`, hover `#3a3d5c`) to make a measurement pass. A measurement that contradicts a frozen contract value is reported as a contract conflict, not absorbed silently.
- MUST NOT claim phone-width evidence from a 1280 by 720 rendering. Each width proof uses its own Playwright context at the exact size.
- No build step, backend, dependency or external asset may be introduced (hard invariant 1). Playwright is test tooling already installed on this machine, not a project dependency, and no project file imports it.
- All randomness and fixed-tick invariants stay untouched: this phase changes no simulation code.

**Tests:**
- New/changed/deleted: none. Zero new test functions, zero changed, zero deleted. Proof is the Playwright browser run in the Build plan, reported in the verification receipt with measured values per width.
- Fast gate: `node check.mjs`; `node --check` once per `js/` file; `python3 -m py_compile serve.py`; `git diff --check`.
- Conditional gates: browser load gate from `AGENT-INSTRUCTIONS/LOCAL/gates.md`, satisfied by the two-width Playwright proof (counters move, zero console errors, screenshots at desktop and phone width). Agent generation gate: none, no `instructions/SUBAGENTS/` change.
- Slow gate (>2 minutes): none. The proof script runs in well under two minutes; its sole execution owner is the phase implementer, once per revision, with a single rerun at an affected width only after a stylesheet fix.

**Acceptance test:**
- **Executor:** agent.
- Run the Build plan proof once at 390 by 844 and once at 960 by 540 against the served page, per the lock sequence in step 1.
- Expected at both widths: no horizontal scroll, no element past the right viewport edge, zero pairwise overlap among labels, counters and buttons, no clipped counter text, panel at or under one third (phone) or one quarter (desktop) of the viewport width with the scene wider than the panel, every counter and group label at 12px or above, both buttons at least 40px tall with at least 8px gaps, `#counter-tick` increasing between samples, Pause toggling `aria-pressed` and label with pressed background `rgb(90, 30, 156)`, hover on Reset giving `rgb(58, 61, 92)` and hover on the pressed Pause keeping `rgb(90, 30, 156)`, and zero console or page errors.
- Open both screenshots and confirm the grouped panel, dominant scene and legible counters visually. The screenshot paths and measured values go in the receipt.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] Lock sequence followed exactly: pre-existing server used untouched, or own server started under `toy-physics-serve` and stopped by its recorded PID while held.
- [ ] Measurements printed for both widths and every value matches the Expected list in Acceptance test, or the owning stylesheet rule was fixed and the affected width rerun once.
- [ ] Both screenshots saved under `findings/`, opened with the read tool and inspected; the receipt states what each shows.
- [ ] Test budget respected (REPO-RULES §3a): zero new test functions; receipt reports functions added and deleted (0 and 0).
- [ ] Fast phase gate and the browser load conditional gate pass; no slow gate exists.
- [ ] No docs page changes: `docs/requirements.md` items 64, 65 and 69 already state the outcomes proved here, and no behaviour statement in `README.md` or `docs/` changes. Any `style.css` fix restores those stated outcomes.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists, carrying the measured values per width, the screenshot paths, and the console error count per width. Acceptance evidence is the proof run itself, run once by the implementer on the delivered revision.
- [ ] On passing evidence: compress this file into `phases/done/<id>-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session: the next row is `UT`, a user-test phase, so leave its row `ready` and report it, because it has no phase document, advancer or implementer.

**Exit:** Phone-width layout (P1) and phone-width presentation (P2) are measured and screenshot-proven at 390 by 844 and 960 by 540, with any found defect fixed in its owning stylesheet rule, zero console errors at both widths, and the UT row ready for the user test to rerun its stories with viewport-capable tooling.
