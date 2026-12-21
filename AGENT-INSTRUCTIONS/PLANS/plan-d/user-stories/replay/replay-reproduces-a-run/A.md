# Replay a run

The Scenarios group has a **Replay** button. Replay rebuilds the active scenario from its seed and preset at the current canvas size, reapplies the run's recorded input events at their ticks up to the current tick, and leaves the scene at that same tick: the same positions, the same tick and the same readout counts. Replay does not change whether the scene is paused or playing: a paused scene stays paused, and a running scene keeps running.

Your goal is to confirm that pressing **Replay** on a paused or running scene does not visibly change the positions or the readout, and that the button keeps the paused or playing state as it was.
