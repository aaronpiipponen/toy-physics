# Autonomous decisions - plan-c

## 2026-12-16 - Survey remediation scope (C4)

- Decision: the closing survey's four real defects (recorded-but-unapplied throwing events, pointer/keyboard held-grab desync, untracked second pointer, modifier-held KeyG keyup losing its release) get one remediation phase, C4. The cheap minors ride along: import `ZOOM_FACTOR` in `js/app.js`, correct the two `docs/interaction.md` inaccuracies, add `GRAB_MARK_COLOR` to the distinctness check, and change the grab-ring color so it is visibly distinct from the default material (survey user-review recommendation, item 39).
- Reason: each restores stated requirements/contracts (items 30/31/39/42, frozen C1-C3 contracts); all are small and undoable. Deferred-by-contract items (frame-rate counter, visible pressed styling, panel grouping, touch-target size) stay with the polish plan and are not pulled forward.
- How to undo: revert the C4 commits on branch `plan-c`; nothing pushed.

## 2026-12-16 - Advance plan-c to the starting-tree base C1 was detailed against

- Decision: fast-forward branch `plan-c` from `e78b1e7` to `76186fe` (the ten starting-tree/requirements commits between them), then resume the C1 implementer.
- Reason: C1 states its dependency as "none (starting tree at the seed `main` head)" and its verified current state (js/events.js, bodyOutline, MATERIALS, wakeBody/sleeping, world.grab/pullGrab, panel groups) exists exactly at `76186fe` and not at `e78b1e7`. The commits after `76186fe` on `main` are plan-a and plan-b work, which this plan deliberately excludes.
- How to undo: `git reset --soft e78b1e7` on branch `plan-c` before any C1 commits land (or a revert/reset agreed at review); nothing was pushed.
