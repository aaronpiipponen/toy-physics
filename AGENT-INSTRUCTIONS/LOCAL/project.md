# Project sources of truth

- **Product overview:** `README.md` - a static soft-body/cloth and rigid-body physics playground that runs from plain files at the repository root.
- **Requirements:** `docs/requirements.md` - what the finished playground does; the section a change touches is required reading.
- **Repository map:** `index.html` (canvas, the counter readout, and the tools, toggles, scenarios and camera panel groups holding Pause and Reset), `style.css` (page layout and controls), `serve.py` (local static server for the root), `check.mjs` (headless deterministic trace), `js/main.js` (fixed-step frame loop entry point), `js/clock.js` (fixed tick advancement and step timing statistics), `js/app.js` (HUD counters and button wiring), `js/render.js` (canvas drawing of the world), `js/interaction.js` (pointer hit testing, the canvas pointer handlers and the camera transform), `js/world.js` (DOM-free fixed-step world, the step loop, serialization and the grab pull), `js/cloth.js` (cloth patches, soft bodies, ropes, pin helpers and constraint solving), `js/bodies.js` (the body maker, outlines, materials and wake), `js/collision.js` (spatial hash broadphase, separating axis contacts, the impulse solver and sleeping for rigid bodies), `js/events.js` (recorded input events), `js/vec2.js` (pure 2D vector helpers), `js/rng.js` (the one seeded generator), `js/scenarios.js` (the seeded preset builds and deterministic replay).

## Workflow slots

- Domain rules: `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- Gates: `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Documentation: `README.md`, `docs/requirements.md`, `docs/cloth.md`, `docs/bodies.md`, `docs/interaction.md`, `docs/scenarios.md` and `docs/simulation.md`, with the diagram `docs/diagrams/simulation-loop.svg` and the logo `docs/assets/brand/logo.svg`.

The shared workflow instructions under `AGENT-INSTRUCTIONS/BUILDING`, `AGENT-INSTRUCTIONS/PLANNING`, `AGENT-INSTRUCTIONS/SUBAGENTS`, `AGENT-INSTRUCTIONS/TOOLS` and `AGENT-INSTRUCTIONS/PUBLISHING` are read-only inside toy runs, and the harness hard-denies edits to them. Record anything that seems wrong there in the plan findings or handoff for the harness owners instead of editing them.

Release sessions in toy runs never use the question tool (no user answers in a run; the driver brief's standing approval covers release gates). Before the archive move, load the `my-workflow` skill so the shell guard permits moving the plan folder.
