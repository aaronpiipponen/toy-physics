# Project sources of truth

- **Product overview:** `README.md` - a static soft-body/cloth and rigid-body physics playground that runs from plain files at the repository root.
- **Requirements:** `docs/requirements.md` - what the finished playground does; the section a change touches is required reading.
- **Repository map:** `index.html` (canvas, the counter readout, and the tools, toggles, scenarios and camera panel groups holding Pause and Reset), `style.css` (page layout and controls), `serve.py` (local static server for the root), `check.mjs` (headless deterministic trace), `js/main.js` (fixed-step frame loop entry point, scenario controls, replay and interaction wiring), `js/app.js` (HUD counters, control wiring and app controller setters), `js/render.js` (canvas drawing, camera view and debug overlays), `js/camera.js` (camera pan, zoom and screen-to-world mapping), `js/clock.js` (fixed-step clock and step timing), `js/world.js` (DOM-free fixed-step world, step loop, grab pull, resize and scenario serialization), `js/cloth.js` (cloth patches, soft-body loops, ropes, pin helpers and constraint solving), `js/bodies.js` (rigid circle and polygon bodies, outlines, materials, bounds, sleeping and integration), `js/solver.js` (body contact impulse solver), `js/spatialHash.js` (body broadphase), `js/narrowphase.js` (body contact detection), `js/events.js` (recorded input events, their application and replay), `js/scenarios.js` (presets, scenario records and replay), `js/interaction.js` (pointer hit testing and tools), `js/keyboard.js` (keyboard controls), `js/trails.js` (trail history and pruning), `js/vec2.js` (pure 2D vector helpers), `js/rng.js` (the one seeded generator).

## Workflow slots

- Domain rules: `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- Gates: `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Documentation: `README.md`, `docs/README.md`, `docs/requirements.md`, `docs/simulation.md`, `docs/cloth.md`, `docs/bodies.md`, `docs/interaction.md`, `docs/scenarios.md`, `docs/developer-guide.md` and `docs/running.md`, with diagrams under `docs/diagrams/` and the logo at `docs/assets/brand/logo.svg`.

The shared workflow instructions under `AGENT-INSTRUCTIONS/BUILDING`, `AGENT-INSTRUCTIONS/PLANNING`, `AGENT-INSTRUCTIONS/SUBAGENTS`, `AGENT-INSTRUCTIONS/TOOLS` and `AGENT-INSTRUCTIONS/PUBLISHING` are read-only inside toy runs, and the harness hard-denies edits to them. Record anything that seems wrong there in the plan findings or handoff for the harness owners instead of editing them.

Release sessions in toy runs never use the question tool (no user answers in a run; the driver brief's standing approval covers release gates). Before the archive move, load the `my-workflow` skill so the shell guard permits moving the plan folder.
