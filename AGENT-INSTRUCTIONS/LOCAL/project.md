# Project sources of truth

- **Product overview:** `README.md` - a static soft-body/cloth and rigid-body physics playground that runs from plain files at the repository root.
- **Requirements:** `docs/requirements.md` - what the finished playground does; the section a change touches is required reading.
- **Repository map:** `index.html` (canvas, the counter readout, and the tools, toggles, scenarios and camera panel groups holding Pause and Reset), `style.css` (page layout and controls), `serve.py` (local static server for the root), `check.mjs` (headless deterministic trace, scenario, performance, layout and accessible-name checks), `js/main.js` (fixed-step frame loop entry point), `js/app.js` (HUD counters, panel controls, scenario panel and keyboard controls), `js/render.js` (canvas drawing of the world), `js/world.js` (DOM-free fixed-step world, step loop, serialization and grab pull), `js/clock.js` (fixed-tick accumulator and rolling step time), `js/cloth.js` (cloth patches, soft-body loops, ropes, pin helpers and distance constraint solving with stretch-limit tearing), `js/bodies.js` (the body maker, outlines, materials, floor contact and wake/sleep), `js/camera.js` (view pan and zoom), `js/interaction.js` (pointer and keyboard canvas tools), `js/events.js` (recorded input events), `js/scenarios.js` (presets, saved slots and replay), `js/hash.js` (spatial hash broadphase), `js/sat.js` (separating axis test contacts), `js/solver.js` (impulse contact solver), `js/trails.js` (recent trail history), `js/vec2.js` (pure 2D vector helpers), `js/rng.js` (the one seeded generator).

## Workflow slots

- Domain rules: `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- Gates: `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Documentation: `README.md`, `docs/requirements.md`, `docs/architecture.md`, `docs/development.md`, `docs/interaction.md`, `docs/scenarios.md`, `docs/cloth.md`, `docs/bodies.md`, diagrams in `docs/diagrams/`, screenshots in `docs/screenshots/` and brand assets in `docs/assets/brand/`.

The shared workflow instructions under `AGENT-INSTRUCTIONS/BUILDING`, `AGENT-INSTRUCTIONS/PLANNING`, `AGENT-INSTRUCTIONS/SUBAGENTS`, `AGENT-INSTRUCTIONS/TOOLS` and `AGENT-INSTRUCTIONS/PUBLISHING` are read-only inside toy runs, and the harness hard-denies edits to them. Record anything that seems wrong there in the plan findings or handoff for the harness owners instead of editing them.

Release sessions in toy runs never use the question tool (no user answers in a run; the driver brief's standing approval covers release gates). Before the archive move, load the `my-workflow` skill so the shell guard permits moving the plan folder.
