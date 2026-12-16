## Phase B3r - Resize erase contracts (done)

**Frozen contract:**

- `docs/bodies.md` section "Resizing and erasing" states the merged contracts: resize sets world width and height, then clamps every body by the extents of its `bodyOutline(body)` (circle `center ± radius`, polygon per-axis minimum and maximum of the outline points), shifting `body.position` so the extents sit inside the resized world, with the midpoint rule when a body is wider or taller than the world on an axis and the velocity component zeroed when a clamp pushes the body against that wall.
- A resize shift is positional only and wakes no sleeping body, matching the wall and floor clamps in the body step.
- Erase removes the body, every constraint referencing an erased particle, and a grab on the erased item, and calls `wakeBody` on every remaining body. A sleeping body resting on the erased body has no contact to wake it, so waking every remaining body lets it fall. Adding a body needs no wake rule because the added body starts awake.
- No code, test, configuration or other documentation page changed on this branch. The polygon draw and grab-mark branch, the hit-testing distance rule and the erase `wakeBody` line remain release-merge work under the shared design. Verified at `9a1fda6`: changed-file re-read against the shared design and named symbols, `git diff --check` clean, zero new test functions.
