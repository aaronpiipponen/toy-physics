# Closing survey note - plan-e (performance and polish)

Date: 2026-12-20. Branch `plan-e` worktree, surveyed at head `ed204db` with a README wording correction committed afterwards at `0c74ff1`.

## Method

- Dispatched three independent read-only `ops-scout` areas in parallel: (1) requirements coverage and documentation, (2) code and checks (clock, controller, counters, `check.mjs`), (3) presentation and accessibility (`index.html`, `style.css`, `js/app.js`).
- Dispatched one independent read-only `ops-scout` to cross-check every finding together, claim by claim with evidence.
- Ran final browser checks as orchestrator at 960 by 540 and 390 by 844 on `ed204db` under the `toy-physics-serve` lock with a captured server PID, plus reduced-motion emulation at 390 by 844. Screenshots inspected at `/tmp/opencode/plan-e-survey-desktop.png` and `/tmp/opencode/plan-e-survey-phone.png`. Server stopped, port 8912 confirmed closed, lock released.

## Coverage of plan scope

| Scope item | Requirement line | Phase | Verified |
|---|---|---|---|
| 37 | `docs/requirements.md` item 37 | E1 | six readout counters incl. tick and fps in `index.html`, written by `js/app.js` |
| 59 | item 59 | E1 | `advanceClock` accumulates elapsed time, single-tick and batched tick counts identical in `check.mjs` |
| 60 | item 60 | E1 | `MAX_CATCHUP_TICKS = 5`, cap check, fps counter `counter-fps` |
| 35 visible clauses | item 35 | E4 | `[aria-pressed="true"]` fill and border on the control itself |
| 38 visible clauses | item 38 | E4 | `section.panel` region, four labelled `section.panel-group` sections with labels and separation |
| 62 | item 62 | E2 | accessible name scan in `check.mjs`, focus-visible rule for `button`, `select`, `input` |
| 63 | item 63 | E2 | `matchMedia` reduced-motion initial pause through `setPaused(initialPaused)` |
| 64 | item 64 | E2 (page-level) + E4 (panel/control clauses) | phone scroll and no overlap in browser; panel widths 0.24/0.33, controls 40 px, 8 px gaps, non-wrapping labels and counters |
| 65 | item 65 | E4 | counters one fixed Readout region, 13 px labels / 15 px counters, nowrap |
| 66 | item 66 | E3 | `README.md` product overview, run steps and checks |
| 69 | item 69 | E3 | zero console errors at desktop and phone width on `ed204db` and in the final survey browser check |
| 71 | item 71 | E5 | darker panel surface, Readout label, muted counter names and bright values, hover/active feedback, screenshots inspected |

Item 64 maps to E2 and E4. Items 27, 57, 68 and 70 are correctly excluded as verified after the final merge outside the plans.

## Browser check evidence (`ed204db`)

- Desktop 960 by 540 and phone 390 by 844: zero console errors, advancing tick, `step` and `fps` shown, `Play` after Pause click with pressed background `rgb(90, 30, 156)` and border `rgb(169, 138, 224)`.
- Panel accessible name `Controls`, panel/canvas boxes do not overlap and the canvas area is larger. Panel width ratios 0.23999 (desktop) and 0.32997 (phone). Controls 40 px tall, Pause-to-Reset gap 48 px.
- Four groups in order `tools`, `toggles`, `scenarios`, `camera` with visible labels and 1 px solid top borders. Readout label present, 13 px labels and 15 px counters in `nowrap`, no overflow of labels or counters at either width.
- Panel background `rgb(28, 29, 43)` distinct from body/canvas `rgb(35, 36, 52)`, right border `1px solid rgb(74, 76, 107)`.
- Focus-visible rule `button:focus-visible, select:focus-visible, input:focus-visible` present with `2px solid #a98ae0`.
- Reduced motion at 390 by 844: initial `Play`, `aria-pressed="true"`, tick `0`; activating Pause resumes with `Pause`, `aria-pressed="false"` and advancing tick.

## Findings and disposition

| # | Severity | Finding | Cross-check | Disposition |
|---|---|---|---|---|
| 1 | Low | `README.md:34` said particles and bodies advance under gravity and damping, while `stepFallingBodies` in `js/bodies.js` applies gravity only and damping applies to particles in `js/world.js`. | Confirmed | Fixed in `README.md` at `0c74ff1` (one-line wording). |
| 2 | Low | `README.md` seed wording claimed the opening scene is built from seed `1234` and rebuilt from the seed, while `createOpeningState` uses fixed coordinates and seed only seeds `world.rng`. | Confirmed | Softened in `README.md` at `0c74ff1` to state seed `1234` builds the scene and determinism is for a given seed. |
| 3 | Low | `README.md:42` said buttons show pressed state, though Reset has no `aria-pressed`. | Confirmed as broad wording | Reworded at `0c74ff1` to controls show hover, active and focus states and a pressed control shows its pressed state. |
| 4 | Low | `check.mjs` covers accessible names but has no headless assertion for focus-visible CSS, reduced-motion initial pause or the six counters; the accessible-name matcher accepts only `aria-label` or button text. | Confirmed latent | No change: current controls are text buttons, browser gates prove the visual and reduced-motion behavior, and the test budget caps added tests. Recorded as a note. |
| 5 | Info | `js/main.js:52` clamps elapsed to 0.25 s although the 5-tick cap already drops excess; `onReset` does not clear clock/stats. | Confirmed harmless | No change; no contract requires clearing and behavior is consistent. |
| 6 | Low (latent) | Non-wrapping counters can overflow the 33% phone panel at widths below 390 or with 4 to 5 digit merged counts (`constraints 99999`). | Partly confirmed: latent, not manifest at 390x844 with current values | No branch change; noted for the release merge if merged scenario or stress counts grow. |
| 7 | Low | `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` still describes four counters and pending controls; `AGENT-INSTRUCTIONS/LOCAL/project.md` omits `js/clock.js` and describes `js/app.js` as counter wiring only. | Confirmed stale, harness/local-owner material | Not edited by plan-e; recorded here for the harness/local owners. |
| 8 | Info | Out-of-scope: this branch's Tools and Camera groups are empty and Toggles holds only Pause; plan-c controls and hooks arrive at the agreed release merge (`shared/plan-e-coding-done+plan-c-C2.md`). `js/app.js` tool loop is empty and no-op on this branch. | Confirmed | Not a defect on this branch. |
| 9 | Info | Out-of-scope plan wording: done phase filename `E1-performance-counts-and-the-stress-preset.md` retains "stress preset" while its contract says no preset; `full-plan.md` item 27 parenthetical is corrected. | Confirmed | Parenthetical fixed in `full-plan.md`. Filename retained to preserve table and contract links. |

## User-review list

- Confirm the survey results are accepted.
- For the harness/local owners: stale `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` and `AGENT-INSTRUCTIONS/LOCAL/project.md` (omits `js/clock.js`).
- No user-owned product decision is required from this survey. Items 27, 57, 68 and 70 remain for verification after the final merge.
