## Phase D3r4 - Declare merge placement for readout and replay

**Status:** done.
**Depends on:** D3r3 (`phases/done/`).

## Frozen contract

- Detail-only resolution per `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`. No product code, markup, style, test or `docs/` page changed.
- The held D3 detail states the merge placement in its Scope, Build steps 5 and 6, Rules / MUST NOT and Acceptance test: at the release merge the provisional readout collapses into the one readout group, the three `#stats-*` outputs drop, surviving outputs keep their `counter-*` ids, one merged update writes each counter quantity once, and `#replay-button` moves into the Simulation controls group beside Pause and Reset.
- D3 still lands its provisional readout and scenarios-group button placement on this branch for its own gates. The merge collapse and button move are release merge work, with the merged both-widths readout check outside D3.
