## Phase E5 - Finished presentation at desktop and phone width

**Status:** active.
**Depends on:** E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`), which froze the grouped side panel, the 40px element control rule and the `[aria-pressed="true"]` pressed rule, and E5r (`phases/done/E5r-declare-panel-group-rules-generic.md`), whose declaration comment sits above `.panel-group` in `style.css`. E4's done file carries one carry-over into this phase: the duplicate `font: inherit` declaration step 1 removes.
**Scope:** the finished-presentation pass named for E5 in `full-plan.md` over the whole interface on this branch at 960 by 540 and at 390 by 844: coherent spacing and color beside the reference look, a scene that reads clearly at a glance, controls that visibly respond, and every remaining visible presentation defect on this branch fixed. No feature is added and no behaviour changes. E5 does not write the plan's user-test stories; those belong to the `UT` row after the closing survey, and E5 supplies the two screenshots they build on.
**Gate level:** standard - a bounded presentation change to stylesheet rules plus a two-width browser proof, with no durable state, config, security seam or simulation change. The fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase handles only presentation already visible on this branch. It adds one hover rule by element selector and deletes one duplicate declaration, and it changes no markup, script, rendering or simulation value. It does not restyle the canvas drawing in `js/render.js`, whose colors and line widths are the frozen starting look other plans converge on, and it does not add controls, sections, motion or a theme. A measurement in the acceptance test that fails is fixed in the named rule that owns it (panel width, counter size, group gap, control minimum height, pressed rule) and then re-measured; no new rule kind is invented for it.

**Current state (verified):**
- `style.css:61-69` - the `button` rule carries the starting look (padding `6px 14px`, border `1px solid #4a4c6b`, radius `6px`, background `#2e3045`) and its own `font: inherit` declaration. `style.css:71-76` - the element rule from E4 repeats `font: inherit` for `button, select, input` and adds `min-height: 40px`, so the declaration in the `button` rule is a duplicate with no remaining reader.
- `style.css:78-81` - `[aria-pressed="true"]` sets background `#5a1e9c` and border `#a98ae0`. No `:hover` rule exists anywhere in the stylesheet, so an unpressed control gives no hover feedback. A plain `button:hover` rule would outrank `[aria-pressed="true"]` (element plus pseudo-class beats attribute alone), so the hover rule excludes pressed buttons explicitly.
- `style.css:12-111` - body row layout, `.hud` side panel at `25vw` capped at `240px` (`33vw` and 12px counters under the 600px media rule at line 102), `.panel-group` separation and labels, `:focus-visible` from E2, and `.stage { flex: 1; min-width: 0; }` are the E4 frozen presentation; E5 changes none of them.
- `index.html:10-25` - `header.hud` with `aria-label="Playground controls"`, the readout group (six counters) and the Simulation group (Pause, Reset). No other control exists on this branch.
- `js/app.js:13-22` - the paused flag, Pause label and `aria-pressed` change together; `js/main.js:18-29` passes the reduced-motion start and sizes the canvas from its rect. E4's browser receipt measured panel widths, 40px control heights, pressed state in both directions and a reduced-motion start at both widths with zero console errors. E5 changes no JavaScript.
- `js/render.js:4-32` - `drawWorld` draws the floor, constraints, particles and bodies in the page palette. The canvas is the largest visible area at both widths under E4's panel fractions.
- `docs/requirements.md:84,85,89` - items 64, 65 and 69 as they apply on this branch. `README.md:1-10` names no presentation behaviour, so nothing in it goes stale. `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md:1` records that no reference element is accepted yet; the starting `button` rule above is the pending-acceptance look every control converges on, and the hover value step 2 derives from its background.

**Read first (do not invent):**
- `style.css`, `index.html`, `js/app.js` and `js/main.js` - the rules and signatures above.
- `phases/done/E4-grouped-panel-and-visible-control-states.md` - the frozen panel contract and the carry-over step 1 clears.
- `docs/requirements.md` items 64, 65 and 69, and `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `style.css`, `button` rule (lines 61-69) - delete the `font: inherit;` declaration. The `button, select, input` element rule at lines 71-76 already sets `font: inherit` for buttons, so the computed font is unchanged. Nothing else in the `button` rule changes.
2. `style.css`, immediately before the `[aria-pressed="true"]` rule - add `button:hover:not([aria-pressed="true"]), select:hover, input:hover { background: #3a3d5c; }`. The value sits one step lighter than the button background `#2e3045` toward the pressed `#5a1e9c`, so hover reads as a response without matching the pressed state. The `:not([aria-pressed="true"])` guard on buttons keeps a pressed Pause button at `#5a1e9c` while hovered. No other selector gains a hover rule.
3. No other file changes. `index.html`, `js/app.js`, `js/main.js`, `js/render.js` and `check.mjs` stay untouched, and no `docs/` page is created, updated or deleted: `README.md` and `docs/requirements.md` state no presentation detail this phase changes.

**Callers / wiring to update:**
- None. Step 1 removes a duplicate declaration whose value the element rule already supplies; step 2 is a stylesheet rule with no markup or script ripple. `mountApp` in `js/app.js` and the frame loop in `js/main.js` need no change.

**Config / schema / migrations:**
- None. Retained records: the two acceptance screenshots, owned by this plan folder and consumed by the closing survey and the user-test stories.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: duplicate `font: inherit` removed from the `button` rule; one hover rule for unpressed controls added before the pressed rule.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E5-desktop-960x540.png` - created: acceptance screenshot at desktop width.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/findings/E5-phone-390x844.png` - created: acceptance screenshot at phone width.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset, and no absolute asset path.
- No behaviour change: simulation, pause, reset, reduced-motion start and canvas drawing act exactly as after E4.
- No new control, section, motion, theme or canvas restyle, and no presentation rule naming a control by id. The hover rule applies by element selector.
- A pressed control keeps the pressed background while hovered; hover never replaces the visible pressed state.
- No clipping, hidden overflow or text shrink below 12px to make a measurement pass.
- Permanent comments never name a plan or a phase. This phase adds no comment.

**Tests:**
- New/changed/deleted: none. Zero new test functions and no adapted test: `check.mjs` has no test functions, its E2 accessible-name assertion still covers every control, and hover feedback and final presentation are proven by the browser measurements and screenshots in the acceptance test, which a headless script cannot observe.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the stylesheet changes. Desktop width 960 by 540 and phone width 390 by 844, under the `toy-physics-serve` lock, stopping only the server this session started, by its own PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock. At 960 by 540 and at 390 by 844, confirm the page loads with zero console errors, the counters move, and the canvas shows the scene in the panel palette. Measure and report: `header.hud` bounding width at most 25% of the viewport at desktop width and at most 33% at phone width, `main.stage` wider than `header.hud` at both widths; every `button` bounding height at least 40px with at least 8px between successive controls in a group; every counter and group label at least 12px, one line high, inside the panel bounding box with nothing clipped; no two header controls or counters overlap; `document.documentElement.scrollWidth` not exceeding the viewport width.
- Hover proof at desktop width: hover Reset and confirm its computed background is `rgb(58, 61, 92)`; press Pause, hover it, and confirm it keeps the pressed background `rgb(90, 30, 156)` and `aria-pressed="true"`; unhover and confirm Reset returns to `rgb(46, 48, 69)`. Reload with `prefers-reduced-motion: reduce` emulated and confirm the tick counter stays at `0`, the button reads `Play`, and it carries the pressed background from the start.
- Save the desktop screenshot to `findings/E5-desktop-960x540.png` and the phone screenshot to `findings/E5-phone-390x844.png` in the plan folder, open both, and state in the receipt what each shows: the grouped side panel beside the larger canvas at desktop width, and the same panel and canvas holding at phone width with no clipped counter.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] The duplicate `font: inherit` declaration is gone from the `button` rule and every control still computes the inherited page font.
- [ ] An unpressed control shows the hover background on hover; a pressed control keeps the pressed background while hovered.
- [ ] Panel width, control height, gaps, counter size, one-line counters and no horizontal scroll hold measured at 960 by 540 and at 390 by 844, with the canvas the wider area and the scene visible at both widths.
- [ ] Both screenshots are saved in the plan folder `findings/` directory, opened, and described in the receipt.
- [ ] Named tests pass and the browser load carries zero console errors at both widths.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** the interface presents as finished at desktop and phone width: one grouped panel beside a larger readable canvas, controls that respond on hover without losing their pressed state, no duplicate declaration, and screenshots proving both widths.
