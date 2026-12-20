# Findings for the harness owners

## Coordinator hold refused an active first phase (2026-12-20)

Pair plan-c C1 / plan-d D1 overlaps on `js/app.js` and the panel in `index.html`. Both plans'
status tables mark their first phase `active`, as the plan authoring template does. The
coordinator's `hold_arm` call was refused with:

> phase C1 of plan-c is active, not planned; name the plan's next planned implementer phase, or coding-done

Both plans' first phases are active, so no planned implementer phase can be named for this
overlap, and the hold cannot be armed. The conflict-investigator contract names the first phase
whose implementer has not started as a trigger point, which includes an active detailed phase.
The hold tool appears to accept only `planned` rows. Both orchestrators are then stuck waiting
for a channel that cannot open.

Also, the touched-files parser found no block in either first-phase document until plan-d's
re-detail added the `<!-- touched-files:start -->` / `<!-- touched-files:end -->` markers from
`PLANNING/phase-template.md`; plan-c C1 omitted those markers.

Because of the hold refusal, plan-c proceeded with C1's two additive shared-file edits itself
(only the Drag button in the `tools` group and its `js/app.js` wiring), keeping them compatible
with plan-d's additive D1 contract and leaving any textual merge conflict to the release. This is
recorded in `autonomous-decisions.md`.
