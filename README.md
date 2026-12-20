# toy-physics

A static soft-body, cloth and rigid-body physics playground that runs from plain files at the repository root.

---

**Contents**

- [Why it exists](#why-it-exists)
- [What exists in the project](#what-exists-in-the-project)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Data and limits](#data-and-limits)
- [Run your own copy](#run-your-own-copy)

## Why it exists

The playground runs a seeded world of particles, cloth, soft bodies, ropes and rigid bodies in the browser so motion can be watched and controlled directly. The page runs from plain files with no build step, no dependencies, no backend and no network play.

All randomness comes from one seeded generator in `js/rng.js`. The simulation advances in fixed ticks, and a saved scenario replays to identical positions at a given tick. The page renders the world on a canvas, and the layout holds at phone width.

## What exists in the project

- `README.md`: the repository overview, the run steps and the documentation links.
- `index.html`: the page holding the canvas, the counter readout and the control panel groups.
- `style.css`: the page layout and control styles.
- `js/`: the page entry point and the simulation modules, listed under Architecture.
- `serve.py`: the local static server for the repository root.
- `check.mjs`: the headless deterministic check for the world and the page markup.
- `docs/`: the documentation pages, including [the requirements page](/docs/requirements.md).

## Features

### Particles, cloth, soft bodies and ropes

[Cloth, soft bodies and ropes](/docs/cloth.md) covers the particle simulation. Particles advance as verlet particles in fixed ticks with substeps inside each tick. Distance constraints hold pairs of particles at a rest length, and a world setting sets the constraint iteration count for each pass. A world gravity value and a world damping value apply to particles, and a per-kind setting overrides the world value for one kind.

A wind force applies to particles in the direction and strength set in world settings, and particles collide with the floor and the side walls of the world. Seeded placement puts particles and bodies at positions from the world seed. A cloth grid places particles at a spacing with structural constraints between neighbors, and pinned rows hold their particles in place. A soft-body loop holds particles in a closed loop with internal constraints between its particles. A rope holds particles in a chain with pinned or free ends, and a constraint breaks when its stretch passes a stated stretch limit. Runtime actions pin a particle at its position and unpin a particle. A headless check drapes a cloth patch and verifies that the patch settles with constraint lengths at their rest lengths within a stated tolerance.

### Rigid bodies and collision

[Rigid bodies and collision](/docs/bodies.md) covers the body simulation. Rigid bodies include circles and convex polygons, and each body carries an angle and an angular velocity. Mass and inertia come from a body shape and its density. Bodies integrate in fixed ticks under gravity and damping from world settings, and collide with the floor and the side walls of the world.

A spatial hash broadphase rebuilds on each step and reports candidate pairs for narrowphase testing. A separating axis test narrowphase reports contacts for polygon pairs and circle pairs. An impulse solver resolves each contact with the impulses the contact requires, and friction and restitution values come from the material pair of each contact. An impulse applied away from a body center changes the body angle and angular velocity. A stack of rigid bodies settles and holds its resting positions under gravity. Sleeping bodies stop integrating and wake on contact with a moving body. Contacts resolve in a deterministic order derived from body identity. Collision shapes supply the data the debug draw renders for each body, and step cost grows near-linearly with body count through the spatial hash and sleeping bodies.

### Interaction and presentation

[Interaction and controls](/docs/interaction.md) covers the page controls and the canvas. The canvas renders every particle, constraint, rigid body and falling body on each frame, and trails draw the recent positions of bodies and particles. A pointer drag holds the grabbed target toward the pointer for the duration of the drag. A grabbed rigid body is a live body: grabbing wakes it, it is pulled toward the pointer rather than placed on it, and it collides with other bodies while held. Touch pointers add bodies, drag targets and operate the controls at phone size.

Tools add a body, add a cloth patch, and erase the body or particle under the pointer. Erasing an item wakes every sleeping body in the world. Camera controls pan the view and zoom the view by a stated factor. Keyboard controls pause the simulation, advance a single tick, reset the world, and operate every pointer tool. Toggles show and hide trails, collision shapes and the stats readout, and the selected tool and each toggle state are visibly indicated on the control itself.

The control panel is a labeled region separate from the canvas, grouped into labeled sections for tools, toggles, scenarios and camera. Each kind and material renders in a distinct color, and the canvas background is distinct from bodies, particles and constraints. A canvas resize preserves the world scale and every body inside the resized world. The canvas backing store uses the device pixel ratio and draws in CSS pixels. Pointer input enters a replay as a recorded event and in no other form.

### Scenarios and replay

[Scenarios and replay](/docs/scenarios.md) covers saved and replayed worlds. At least five built-in presets build seeded scenes, including the thousands-body `Stress` preset. Reset rebuilds the selected preset and reproduces its tick zero positions exactly, and the opening preset is selected at page load. Named save slots in `localStorage` store scenarios under names the user chooses, and loading a named slot rebuilds the scenario held in that slot.

Export writes the active scenario to a JSON download, and import reads a JSON scenario file and reports a loud error on data with a bad shape or version. A saved scenario carries the seed, bodies, particles, constraints, settings, the paused or playing state and a format version. Replay rebuilds a world from its seed and applies the recorded events at their ticks, and replay reproduces identical positions at a given tick on every run from the same seed and events. The stats readout shows per-scenario body and particle counts and elapsed ticks. A preset runs on page load and animates from its built state, and a save and load round trip preserves the paused or playing state.

### Performance and accessibility

Simulation speed follows elapsed time in fixed ticks and ignores the display frame rate. Catch-up ticks per frame are capped at a stated maximum, and the readout shows the frame rate and step time counters. Every control carries an accessible name and a visible focus indicator. A `prefers-reduced-motion` setting starts the simulation in the paused state.

The layout holds at phone width with no overlapping controls and no horizontal scroll. Controls are at least 40 px tall with at least 8 px gaps between them, counter and label text is at least 12 px, and counters sit in one fixed readout region.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Page interface | HTML, CSS and JavaScript ES modules | Runs the page in a browser with no build step |
| Simulation | JavaScript ES modules under `js/` | Holds the DOM-free world and the page modules with no dependencies |
| Local server | Python 3 standard library `http.server` in `serve.py` | Serves the repository root on `127.0.0.1` |
| Headless check | Node.js with the built-in `node:fs` in `check.mjs` | Runs the deterministic world checks and prints `ok` |

No dependency or tool version is pinned in the repository.

## Architecture

`js/world.js` owns the DOM-free world and the step order. `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/vec2.js` and `js/rng.js` hold the simulation concepts. `js/clock.js` owns fixed-tick accumulation and step timing, and `js/main.js` owns the frame loop. `js/render.js` draws the world on the canvas, and `js/app.js` wires the HUD and the controls in `index.html`.

### Repository layout

- [The simulation modules](/js/): holds the DOM-free simulation modules and the page modules.
- [The documentation pages](/docs/): holds the requirements and the area documentation pages.

## Data and limits

The playground depends on plain files at the repository root, a browser, the one seeded generator in `js/rng.js`, and named scenario slots in browser `localStorage` plus JSON import and export.

The playground includes no fluid or gas simulation, no cloth self-collision, no 3D, no backend or network play, no build step, and no external assets or libraries.

## Run your own copy

Requirements:

- Python 3 to run `serve.py`.
- Node.js to run `check.mjs`.
- A browser to open the page.

Steps:

1. From the repository root, run `python3 serve.py`. The command prints `http://127.0.0.1:8911/`. Open that address in a browser and the playground runs. `python3 serve.py --port <port>` serves on another port and prints `http://127.0.0.1:<port>/` with that port.
2. From the repository root, run `node check.mjs`. The command prints `ok`.
