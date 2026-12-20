# Autonomous decisions

## A1 shared step-core files in the serial run

- **Decision:** A1 may change `js/world.js` as its scope and build plan state (particle integration, `settings.kinds`, the second opening patch and the step doc comment); it still changes nothing in `js/vec2.js`.
- **Reason:** `scope.md` protects `js/world.js` and `js/vec2.js` from changes outside a coordinator resolution, but this run is serial: the user states no coordinator watches it and no other plan runs beside it. The plan's own A1 scope, binding design rule and detailed phase all explicitly require the `js/world.js` changes, and requirement items 3 and 4 cannot be implemented without them. There is no competing rigid-body session to resolve with.
- **Undo:** revert the A1 commits in the `plan-a` worktree; no other plan or shared state is affected.
