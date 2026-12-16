# Autonomous decisions - plan-e

## 2026-12-16 - E4 scopes out the sidebar width-fraction clause

- Decision: E4 groups and styles the controls this tree actually has (counters plus Pause/Reset in the wrapping top header) and does not apply the full-plan E4 clauses "panel covers no more than one quarter of the viewport width on desktop and one third on phone width".
- Reason: `docs/requirements.md` items 35, 38, 64 and 65 state no width fraction; the fractions were written for a sidebar panel in a different starting tree that this tree does not have (no `section.panel-group`, no sidebar). Canvas dominance is still proven by E4's acceptance check (header panel area smaller than canvas area).
- Undo: redesign the header into a sidebar panel in a later phase (e.g. E5) and re-measure the fractions there.

## 2026-12-16 - E5 implements no item-71 clause

- Decision: E5 does the finished-presentation pass for the clauses this tree has (items 35, 38, 62, 64, 65 as built by E2/E4) and implements nothing for "item 71".
- Reason: this tree's `docs/requirements.md` ends at item 70, verified by the E5 audit; the plan prose naming item 71 describes a different starting tree and needs no phase change.
- Undo: if an item 71 is added to requirements, detail it into a presentation phase then.

## 2026-12-16 - Orchestrator frees port 8911 of the orphaned plan-d server for E6

- Decision: before dispatching E6's implementer, stop pid 147903 (`serve.py --port 8911`, cwd in the sibling plan-d worktree) by exact pid.
- Reason: E6's acceptance requires browser proof at the configured `base_url` (8911) and forbids the implementer from touching a foreign server, expecting the orchestrator to coordinate the owner. The listener's parent is pid 1 and it has run orphaned for over an hour, so no live owner session remains to coordinate with; leaving it would block E6 at its preflight forever. This is the same foreign binding recorded in every E1-E5 receipt and the survey.
- Undo: restart plan-d's static server from its worktree (`python3 serve.py --port 8911` in `../plan-d/`) if that tree is ever served again.
