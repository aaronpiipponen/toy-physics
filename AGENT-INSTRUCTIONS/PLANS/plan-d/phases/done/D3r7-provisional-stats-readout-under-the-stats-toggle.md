## Phase D3r7 - Provisional stats readout under the Stats toggle

**Status:** done.
**Depends on:** D3r6 (`phases/done/`), D3r4 (`phases/done/`), held D3, and `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C3+plan-d-D3.md`.

## Frozen contract

- Detail-only resolution. No product code, markup, style, test or `docs/` page changed on this branch. Plan-d branch markup, ids and writes are unchanged pre-merge.
- The held D3 detail states in Scope, Read first, build steps 5 and 6, Rules, Acceptance test and Completion checklist that its `section.readout` spans and `#stats-*` writes are provisional pre-merge duplicates of the `counter-tick`, `counter-bodies` and `counter-particles` quantities.
- At the release merge the provisional outputs drop and their quantities survive only as the `counter-*` nodes in the one readout group. Plan-c's Stats toggle collects `.counter` elements at mount, so it hides those surviving nodes post-collapse by identity. There is no state where scenario stats stay visible while the HUD counters are hidden, and no separate hide scope is needed.
- No Stats toggle, hide scope, second readout collection or second update function is built on this branch. The D3r4 readout collapse, surviving `counter-*` ids, one-write rule and Simulation group button move stand unchanged.
