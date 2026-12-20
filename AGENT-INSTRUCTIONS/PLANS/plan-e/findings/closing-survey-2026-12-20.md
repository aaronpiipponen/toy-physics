# Closing survey note - plan-e (2026-12-20)

Scope surveyed: branch `plan-e` at commit `e601db4` (`76186fe..HEAD` changes `README.md`, `check.mjs`, `index.html`, `js/app.js`, `js/clock.js`, `js/main.js`, `style.css`) against `docs/requirements.md` items 37, 59, 60, 62 to 66, 69 and 71 plus the visible presentation clauses of items 35 and 38, with items 27, 57, 68 and 70 explicitly outside the plan.

Method: four read-only `ops-scout` area passes (clock and counters; accessibility and phone-width layout; panel styles and finished presentation; documentation and requirement traceability), then one read-only `ops-scout` cross-check of every observation claim by claim against the tree, guides and shared design. The orchestrator ran `node check.mjs`, the final browser load at desktop and phone width, and wrote this note from the saved returns.

## Verification run by the orchestrator

- `node check.mjs` prints `ok`, exit 0; worktree clean at `e601db4`.
- Final browser load of the `plan-e` root on an own `python3 serve.py --port 8915` under the `toy-physics-serve` lock (ports 8911 and 8912 were occupied by listeners started by other sessions, left untouched; own PID 2344190 stopped, lock released):
  - Desktop 960x540: zero console/page errors; tick 36 -> 108 over 600 ms; step 0.02 ms and fps 60 shown beside tick; panel 240 px wide; both controls 40 px tall; Pause click shows `Play` with `aria-pressed="true"` and accent fill `rgb(169, 138, 224)`, ticks stop at 124, second click shows `Pause`/`aria-pressed="false"` and ticks resume to 178; scrollWidth 960 equals clientWidth.
  - Phone 390x844: zero console/page errors; tick 36 -> 108 over 600 ms; panel 129.98 px wide; controls 40 px tall; Pause stops ticks at 120 and resumes to 174; scrollWidth 390 equals clientWidth.
  - Screenshots inspected at both widths: panel titled `Controls` with `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera` sections, Pause and Reset controls, canvas with cloth grid and bodies; captions in the secondary tone, groups separated, counters readable, no clipped or wrapped text.
  - Temporary script, screenshots and log under `/tmp/opencode/sv-plan-e*` removed after the check.

## In-scope findings and dispositions

None. Cross-check confirmed every area passes its frozen contract and the mapped requirements:

- E1 (items 37, 59, 60): `js/clock.js` owns `MAX_CATCHUP_TICKS` (5), the fixed-tick accumulator with dropped leftover at the cap, and the 60-sample rolling step mean; `js/main.js` runs fixed ticks only through `advanceClock`, times each `stepWorld` into `recordStepMs`, computes the frame rate from frame timestamps, keeps timing state off the world, and caps elapsed at 0.25 s; `index.html` and `js/app.js` show tick, step, fps, bodies, particles and constraints; `check.mjs` asserts batching independence, cap and rolling mean without any timing assertion. `js/clock.js` and `js/world.js` remain DOM-free.
- E2 (items 62, 63, page-level 64): `mountApp(document, hooks, initialPaused)` renders the Pause button state through one helper and `js/main.js` starts paused from `matchMedia("(prefers-reduced-motion: reduce)").matches` once with no second state or listener; `:focus-visible` outline covers `button`, `select`, `input`; `check.mjs` requires every control in `index.html` to have text or `aria-label` and fails on zero matches; no overflow masking or extra breakpoint.
- E4 and E5 (visible clauses of 35 and 38, panel clauses of 64, 65, item 71): `header.hud` is a labelled side panel at 25% width (one third at 600 px and below), flex-section blocks show captions from `aria-label` including the visible `Controls` title at 12 px weight 600 in `#a3a4b8`, counters are 12 px and non-wrapping in the single readout region, controls are at least 40 px tall with 8 px gaps, `[aria-pressed="true"]` and hover/active states are visible by selector, the canvas is the largest area at both widths, and the palette is the frozen set with `#a3a4b8` already drawn by `js/render.js`.
- E3 (items 66, 69): `README.md` follows `README-GUIDE.md` order and the style guide; commands and outputs match `serve.py` and `check.mjs`; links point only at allowed repository targets, with the four area docs declared by sibling plans and arriving at the release merge; only `README.md` changed in E3; browser load has zero console errors at both widths.
- Scope mapping: 37/59/60 -> E1, 62/63 and page-level 64 -> E2, panel 64/65/35/38 -> E4, 71 -> E5, 66/69 -> E3; item 64 maps to E2 and E4; items 27, 57, 68 and 70 are excluded as post-merge checks. All five done phase files exist under `phases/done/`; SV, UT and REL rows match the cleanup order.
- Shared overlap: plan-e wrote no resolution phase; its landed `check.mjs` blocks match the plan-e side of `PLANS/shared/plan-b-B3+plan-e-coding-done.md` and stay frozen for the release merge.

## User-review items

1. **README limits listing vs style guide (`README.md:19`, `:91`):** the README lists what the playground does not include, which `DOCUMENTATION-STYLE-GUIDE.md` rule 2 discourages, but E3's contract requires `Data and limits` to state the requirements limits verbatim. Recorded as a deliberate departure for the user/release; no change on this branch.
2. **README module list after the release merge (`README.md:28`, `:80`):** the Architecture paragraph names this branch's modules only; sibling plans add `js/spatialHash.js`, `js/sat.js`, `js/solver.js`, `js/interaction.js` and `js/scenarios.js`, and the four area docs pages arrive at the release merge. The release merge should refresh the module list and verify the four links; no change on this branch.

## Out-of-scope observations for the owning plans, release and coordinator

- `docs/requirements.md:80` and `README.md:63` say only "a stated maximum" while the cap value 5 is in `js/clock.js:5`; wording mirrors the requirement, not a defect.
- `check.mjs` accessible-name check parses static `index.html`; controls added by parallel plans statically are checked after merge, runtime-injected ones are not; re-run after the release merge.
- `white-space: nowrap` on captions and counters fits current labels at 390 px; longer captions added by other plans could overflow the 130 px panel.
- Non-text contrast of the control border (`#4a4c6b`) on the panel (`#2e3045`) is about 1.56:1 and the panel/stage pair about 1.18:1; frozen palette from E4/E5 contracts, no requirement sets a ratio, subjective item 71 judgement at release.
- `check.mjs:6` still carries the side-effect `import "./js/cloth.js"`; the shared design drops it and unions imports at the release merge. The shared design wording "zero new functions beyond snapshot" does not match the landed `readAttributes` helper and E2 contract wording; the design names `readAttributes` as an allowed distinct name and freezes plan-e's landed check work, so no branch change.
- `AGENT-INSTRUCTIONS/LOCAL/project.md` repository map omits `js/clock.js`; harness-owned, not edited.
- Service note: port 8912 was held by plan-c's listener PID 2183150 and port 8911 by another session's listener; both left untouched per `gates.md`.
