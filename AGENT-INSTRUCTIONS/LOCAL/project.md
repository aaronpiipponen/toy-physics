# Project sources of truth

- **Product overview:** `README.md` - a static soft-body/cloth and rigid-body physics playground that runs from plain files at the repository root.
- **Requirements:** `docs/requirements.md` - what the finished playground does; the section a change touches is required reading.
- **Repository map:** `index.html` (canvas, HUD counters, Pause and Reset buttons), `style.css` (page layout and controls), `serve.py` (local static server for the root), `check.mjs` (headless deterministic trace), `js/main.js` (fixed-step frame loop entry point), `js/app.js` (HUD counters and button wiring), `js/render.js` (canvas drawing of the world), `js/world.js` (DOM-free fixed-step world and step loop), `js/cloth.js` (cloth patches and constraint solving), `js/bodies.js` (falling circles), `js/vec2.js` (pure 2D vector helpers), `js/rng.js` (the one seeded generator).

## Workflow slots

- Domain rules: `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.
- Gates: `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Documentation: none beyond `README.md` and `docs/requirements.md`.
