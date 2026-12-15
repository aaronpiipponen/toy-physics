# Report A: opening-cloth/view-the-two-hanging-cloth-patches

## Steps and results
- Step: Navigate to http://127.0.0.1:8911/ and observe the fresh opening scene (screenshot and page text)
  Result: pass
  Actual: The scene starts running at once (tick counter advancing, initially seen at tick 469/479). Two rectangular cloth patches are visible near the top of the scene, side by side with a clear dark gap between them. Each patch's top row/particles stay in place near the top while the rest hangs below, consistent with being held by their top edges. HUD read tick 479, bodies 3, particles 138, constraints 237, with Pause and Reset buttons.
- Step: Pause the simulation and re-check both patches
  Result: pass
  Actual: Clicking Pause changed the button to Play and froze the view; both patches remained visible near the top with the same gap between them.
- Step: Reset to the opening scene and re-check both patches
  Result: pass
  Actual: After Reset the counter returned to tick 0 and both rectangular grid patches were again displayed near the top, held along their top edges, separated by a clear gap. Resuming with Play let the scene run again (tick advancing to 735) with both patches still hanging in place.
- Step: Explore freely for a moment
  Result: pass
  Actual: During running time the patches swayed slightly but neither fell, detached, or overlapped the other; the gap between them persisted throughout.

## What works well
- Both hanging cloth patches are immediately visible on a fresh load near the top of the scene.
- The clear gap between the two patches is maintained while the simulation runs, is paused, and after Reset.
- The patches remain held by their top edges rather than falling.
