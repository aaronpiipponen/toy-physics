# Report a missing scenario

1. Clear the Scenario name field so it is empty, then press Save.
   - Expected: the status area reports that the scenario name is empty, and the Opening scene keeps running unchanged.

2. With the Scenario name field still empty, press Load.
   - Expected: the status area reports that the scenario name is empty, and the Opening scene keeps running unchanged.

3. Type a name that has not been saved in this browser session, such as `no such scenario`, and press Load.
   - Expected: the status area reports that there is no saved scenario under that name, and the Opening scene keeps running with its counters unchanged.

4. Press Pause and note the tick, then repeat step 3 with a different unsaved name.
   - Expected: the same kind of message appears, the tick stays at the noted value, and the scene stays paused.
