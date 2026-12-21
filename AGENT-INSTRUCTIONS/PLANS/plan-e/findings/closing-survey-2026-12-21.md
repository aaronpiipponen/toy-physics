# Closing survey note - plan-e - 2026-12-21

Surveyed branch `plan-e` at HEAD `ab3e890` (all implementation phases E1, E2, E4, E5, E3 done). Survey method: three read-only `ops-scout` area scouts in parallel (clock and counters; layout, accessibility and presentation; README, documentation and requirement mapping), then one read-only `ops-scout` cross-checking every finding together. The orchestrator also ran the final browser check at 960x540 and 390x844 under the `toy-physics-serve` lock on port 8911 (server PID captured and stopped, port clear, lock released).

## Final browser check (desktop 960x540, phone 390x844)

- Page loads, tick counter advances (desktop 75 -> 135, phone 74 -> 135), `step ms` shows (`0.02` / `0.01`), `fps` shows `60`, zero console errors at both sizes.
- Pause button shows text `Pause` with `aria-pressed="false"`; after click it reads `Play` with `aria-pressed="true"` and the pressed accent (`rgb(169,138,224)`, hover variant while the pointer rests on it).
- Panel `aside.panel` has accessible name `Controls`, width 230.4 px at 960 and 124.8 px at 390 (under the 240 px and 130 px caps); canvas area is larger than panel area at both widths (394k vs 124k, 224k vs 105k); five `section`s labelled by headings `Readout`, `Tools`, `Toggles`, `Scenarios`, `Camera`; both controls 40 px tall.
- Phone width: `document.documentElement.scrollWidth` 390 equals viewport 390, no horizontal scroll.
- Canvas computed backdrop is the radial gradient through `rgb(46,48,69)`, `rgb(35,36,52)` and `rgb(27,28,41)`.
- Reduced motion (`prefers-reduced-motion: reduce`): initial `Play` with `aria-pressed="true"` and accent background, tick stays `0`, zero console errors.
- `node check.mjs` prints `ok`; `node --check` clean on every `js/` file; `python3 -m py_compile serve.py` clean; `git diff --check` clean.

## Scope-to-phase and requirements mapping

Every in-scope item in `full-plan.md` (37, 59, 60, 62-66, 69, 71 and the visible presentation clauses of 35 and 38) maps to a phase row and a `docs/requirements.md` line:

- 37, 59, 60 -> E1 (`docs/requirements.md:51,79,80`): clock (`js/clock.js` `MAX_CATCHUP_TICKS = 5`, `advanceClock`, `recordStepMs` 60-sample mean), `js/main.js` elapsed-driven ticks capped at 5, smoothed fps, `step ms` and `fps` readout counters, `check.mjs` batching-independence, cap and rolling-mean checks. PASS.
- 35 visible clauses -> E4 (`docs/requirements.md:49`): `[aria-pressed="true"]` accent state applies to any control; Pause shows it. PASS.
- 38 visible clauses -> E4/E5 (`docs/requirements.md:52`): `aside.panel` named `Controls` distinct from canvas, five labelled separated sections, canvas larger at both widths. PASS.
- 62 -> E2 (`docs/requirements.md:82`): accessible-name assertion over `button`, `select`, `input` in `check.mjs`; shared `:focus-visible` outline on the three element selectors. PASS.
- 63 -> E2 (`docs/requirements.md:83`): `matchMedia("(prefers-reduced-motion: reduce)")` read once at load starts paused with `Play` / `aria-pressed="true"`. PASS.
- 64 page-level clauses -> E2 (`docs/requirements.md:84`): phone width has no horizontal scroll and no overlapping controls. PASS.
- 64 panel clauses -> E4 (`docs/requirements.md:84`): panel 24vw / 32vw caps, 40 px control height, at least 8 px gaps, 12 px unclipped unwrapped counters and labels. PASS.
- 65 -> E4 (`docs/requirements.md:85`): 13 px desktop / 12 px phone counter and label text, one fixed `section.readout`. PASS.
- 66 -> E3 (`docs/requirements.md:86`): README presents the product, run and check steps, and `/docs/requirements.md` link following the README guide and style guide; only existing root-relative targets and valid heading slugs. PASS.
- 69 -> E3 (`docs/requirements.md:89`): zero console errors at desktop and phone width (also re-verified by the final survey browser check). PASS.
- 71 -> E5 (`docs/requirements.md:91`): muted readout labels with primary values, control hover and active responses for unpressed and pressed states, radial canvas backdrop, preserved E4 layout and accessibility contracts. PASS (with the out-of-scope phone canvas observation below).
- Out-of-scope items 27, 57, 68 and 70 are not mapped to a phase, as `full-plan.md` states.

No in-scope requirement is missing a phase or a requirement line.

## Findings

No finding violates an in-scope plan-e requirement or frozen contract. No survey remediation phase is required.

- **A (low, advisory):** Reset rebuilds the world (`js/main.js:22-25`) but leaves `clock.accumulator`, `stepStats.samples` and `fps` untouched. Displayed `step ms` mixes pre-Reset samples for up to 60 steps and first post-Reset tick shifts by at most ~8 ms. E1's frozen contract does not require clearing timing on Reset. Optional polish only.
- **C (low, advisory):** Pause button text is `Play` while `aria-pressed="true"` (`js/app.js:14-19`), which reads as an action label plus a state flag to assistive technology. This is exactly the E2 frozen contract; changing it is a user/contract decision, not a defect.
- **D (low, advisory):** `canvas#scene` carries `aria-label` without `role="img"` or fallback content (`index.html:36`). Requirement 62 covers controls; not a failure.
- **G (low, fixed by orchestrator in survey):** README wording said particles and circles stay "inside the world bounds" while `js/world.js:93-124` clamps the floor and side walls. Changed both sentences in `README.md` to "the floor and side walls".
- **F (low, recorded for release docs pass):** `docs/requirements.md:84` (item 64) uses two semicolons, contrary to the documentation style guide. Added to `docs-pass.md`; `docs/requirements.md` is in the release documentation pass.
- **I (known):** `docs/requirements.md:5` absence list remains on `docs-pass.md` for the release documentation pass.
- **B, H (info):** intentional 0.25 s elapsed clamp and timer fallback from the starting tree; fps counts frames while paused; `check.mjs:6` side-effect import of `js/cloth.js` is harmless; phase rows are descriptive about item numbers but complete.

## Out-of-scope observations for final merge and harness owners

- **E:** At 390 px phone width the canvas is 265 px wide while the opening cloth patch is placed at fixed x 120..372 (`js/world.js:49`, `js/cloth.js`), so the right part of the patch is clipped on the phone screenshots. World scale and opening coordinates are owned by plan-c (requirements 40 and 41); plan-e was forbidden from editing `js/world.js`. Check after merge.
- **J:** `js/main.js:10-13` sizes the canvas backing store from CSS pixels without `devicePixelRatio`, while requirement 41 asks for device pixel ratio. Not in plan-e scope; owned by plan-c. Both plans edit `js/main.js`, so keep plan-c's sizing and plan-e's clock together at merge.
- **K:** `AGENT-INSTRUCTIONS/LOCAL/project.md` line 5 has a stale `js/cloth.js` description (no ropes, loops or tearing), omits `js/clock.js`, and its documentation slot names `docs/cloth.md`, which does not exist on this branch. Workspace-owned workflow file; not edited by this plan.
