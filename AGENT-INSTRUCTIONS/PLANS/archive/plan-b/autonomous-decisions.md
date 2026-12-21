# Autonomous decisions - plan-b

Decisions taken by the plan orchestrator inside the approved scope under autonomous mode, with
their reason and how to undo them.

- **Coordinator pair settlements accepted as proposed unless the partner requested a change**
  (`plan-a-A2+plan-b-B2`, `plan-b-B3+plan-c-C2`, `plan-b-coding-done+plan-d-D3`,
  `plan-a-coding-done+plan-b-B3`, `plan-b-coding-done+plan-a-coding-done`): each chosen design kept
  the shared world/step/check contract compatible with the agreed plan order and assigned merge-only
  work to the release merge. Recorded in `AGENT-INSTRUCTIONS/PLANS/shared/`. Undo by asking the
  coordinator to reopen the pair and rewriting the shared design and resolution phases.
- **Resolution phases B2r, B3r, B3r2, B3r3, B3r4, C2r3, D3r3, A3r2, P1r taken in the agreed order
  from the shared designs:** the routing kept each plan independently completable on its branch
  and avoided cross-plan code dependence. Undo by re-detailing the held phase from its branch.
- **Rigid-body material set chosen during B3 detail as default, wood, stone and rubber with the
  stated distinct colors, friction and restitution:** this satisfies the material-pair,
  distinct-color and background-contrast requirements without a product-name requirement. Undo by
  reverting the material entries, solver checks, `docs/bodies.md` table and check fixtures in a
  later phase.
- **Closing survey remediation P1 added for in-scope findings 1, 2, 3, 4, 10, 11 and related
  coverage:** the off-center stack failure against requirement 24, the SAT containment depth
  defect, inherited material keys, the exported-step ordering bug and `docs/bodies.md` drift were
  clear defects toward stated requirements and were fixed in one phase; the contact-model change
  is listed in the survey note's user-review list for acceptance. Undo by reverting P1 and
  restoring the B3/B2r contact and overlap behavior.
- **User-test remediation P2 added and implemented for report problems P1 and P2:** moved the opening circles to world-size fractions clear of the cloth and above the floor, added the 24px floor band and inset world height with the floor line at `world.height`, and added a headless placement assertion. Both reported problems were real and agent-verifiable; user test not retried. Undo by reverting `0cce6cf` if the placement or floor band is rejected at release.
- **Final closing-survey browser load run on post-remediation head `32a1f7f` on port 8912 under the
  `toy-physics-serve` lock:** confirmed the opening cloth patch and three circles render with the
  counters moving and zero errors at desktop and phone widths. Undo not applicable to evidence.
- **P2 opening placement and floor-inset release merge note recorded in the P2 done contract:** the release merge-resolution pass must carry the world-size-relative circle placement and the inset floor band/line into the merged opening state, `js/main.js` and the plan-c camera renderer, superseding older fixed positions where the user-test report requires it. Undo by revisiting at release merge resolution.
