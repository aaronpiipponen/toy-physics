## Phase C2r5 - World size and replay invalidation (done)

**Frozen contract:**

- Every width and height handed to `createWorld`, `deserializeWorld` or `replayScenario` is in CSS pixels from `sizeCanvas()`. `canvas.width` and `canvas.height` are backing store dimensions (CSS size times device pixel ratio) and never a world size.
- `replayBase` stores `{seed, preset, width, height}` with the exact width and height local arguments passed to `createWorld` in that `buildPreset` call, with no canvas value re-read at replay time.
- A resize that changes the CSS size clears `replayBase` beside `resizeWorld` on the merged tree (on the scenarios branch before the merge, beside its rewrite of `world.width` and `world.height`). The handler clears exactly when the new size differs from the world size before the rewrite, and a same size resize clears nothing. Camera pan and zoom are view state and never clear a replay base.
- No `replayBase` symbol exists on this branch. The wiring above is release merge work.
