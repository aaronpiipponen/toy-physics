# Replay after a load asks for a reset

Replay rebuilds the active scenario from its seed and the preset the run was built from. A scenario opened with **Load** (or **Import**) has no preset base, so **Replay** on it shows an error in the panel asking for **Reset** first, and leaves the active scenario unchanged. After **Reset** rebuilds the preset shown in the **Preset** list, **Replay** works again.

Your goal is to confirm that sequence with a saved slot: save a paused scene, load it back, try Replay and see the message and unchanged scene, then Reset and replay the rebuilt preset successfully.
