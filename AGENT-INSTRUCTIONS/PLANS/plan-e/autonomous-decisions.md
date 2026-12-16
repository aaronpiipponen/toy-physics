# Autonomous decisions - plan-e

## 2026-12-16 - E4 scopes out the sidebar width-fraction clause

- Decision: E4 groups and styles the controls this tree actually has (counters plus Pause/Reset in the wrapping top header) and does not apply the full-plan E4 clauses "panel covers no more than one quarter of the viewport width on desktop and one third on phone width".
- Reason: `docs/requirements.md` items 35, 38, 64 and 65 state no width fraction; the fractions were written for a sidebar panel in a different starting tree that this tree does not have (no `section.panel-group`, no sidebar). Canvas dominance is still proven by E4's acceptance check (header panel area smaller than canvas area).
- Undo: redesign the header into a sidebar panel in a later phase (e.g. E5) and re-measure the fractions there.
