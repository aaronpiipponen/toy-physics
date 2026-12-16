<p align="center">
  <img src="/docs/assets/brand/logo.svg" alt="Physics playground">
</p>

<p align="center">Physics playground is a static soft-body, cloth and rigid-body playground that runs from plain files at the repository root.</p>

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

Physics playground puts several kinds of motion into one browser page. A visitor selects a preset, watches cloth drape and bodies collide, and manipulates the scene with pointer and keyboard tools.

The project runs from plain files in a browser with a local static server. Seeded scenes and fixed simulation ticks give a scene the same positions on a repeated run from the same seed and inputs. A headless check verifies the opening scene, presets, scenarios and replay without a browser canvas.

## What exists in the project

- [index.html](/index.html) holds the canvas, the counter readout and the tools, toggles, scenarios and camera panel groups.
- [style.css](/style.css) holds the page layout and control styling.
- [serve.py](/serve.py) serves the repository root as static files on 127.0.0.1.
- [check.mjs](/check.mjs) runs the headless deterministic trace.
- [js/main.js](/js/main.js) enters the fixed-step frame loop and [js/world.js](/js/world.js) holds the DOM-free fixed-step world.
- [docs/requirements.md](/docs/requirements.md) states the playground requirements, and the pages under `docs/` describe interaction, scenarios, bodies, cloth and the simulation loop.

## Features

The [requirements page](/docs/requirements.md) states the full behavior, and the [interaction page](/docs/interaction.md), [scenarios page](/docs/scenarios.md), [bodies page](/docs/bodies.md), [cloth page](/docs/cloth.md) and [simulation page](/docs/simulation.md) describe the controls, persistence, collision, particle systems and fixed-step loop.

### Seeded presets

Six built-in presets build the Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner and Stress scenes. Each preset places particles and bodies from the world seed, and **Reset** rebuilds the selected preset at tick zero. The page loads with the Opening preset selected.

### Cloth, ropes and soft bodies

Verlet particles form cloth patches, rope chains and soft-body loops. Distance constraints hold particle pairs at a rest length, pinned particles hold a position, and a constraint breaks after its stretch passes the configured stretch limit.

### Rigid bodies and collision

Rigid circles and convex polygons carry mass, inertia, angle and angular velocity from their shape and density. A spatial hash lists candidate pairs, a separating axis test reports contacts, and an impulse solver applies normal and friction impulses from the material pair. Sleeping bodies stop integrating and wake on contact with a fast moving body.

### Pointer and keyboard tools

The **Drag**, **Add body**, **Add cloth** and **Erase** tools act at the press point on the canvas. Keyboard controls move a cursor over the canvas and operate the same tools with **G**, **B**, **C** and **E**. **Space** or **P** pauses or resumes the simulation, **S** advances one tick while paused, and **R** resets the world.

### Camera

The **Camera** group pans the view in four directions and zooms the view by a factor of 1.25 per press. The view scale stays between 0.25 and 4, and **Reset view** returns the view to the world origin at zoom one.

### Scenarios, save, load, export, import and replay

**Save** stores the active scenario in a named localStorage slot and **Load** restores the slot paused at the saved tick. **Export** downloads the active scenario as JSON and **Import** reads a JSON scenario file. **Replay** rebuilds a run from its preset and seed and applies the recorded pointer events at their ticks.

### Counters and toggles

The counter readout shows tick, step time, frame rate, body count, particle count and constraint count. **Trails** draws recent positions, **Collision shapes** strokes body outlines, and **Stats** shows or hides the counter readout. **Pause** pauses the simulation and changes to **Play**.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Page | HTML and CSS in `index.html` and `style.css` | Holds the canvas and the labelled control panel groups. |
| Simulation and interface | Plain ES modules under `/js` | Holds the world core, solver modules, DOM wiring and canvas drawing. The modules carry no dependencies and need no build step. |
| Drawing | Canvas 2D | Draws particles, constraints, rigid bodies and trails each frame. |
| Local serving | Python 3 standard library in `serve.py` | Serves the repository root as static files. |
| Headless check | Node.js in `check.mjs` | Steps the DOM-free world and verifies positions, scenarios and replay. |

## Architecture

The DOM-free world core in [js/world.js](/js/world.js) owns simulation state and the fixed-step loop, and the cloth, bodies and solver modules under `/js` own particle placement, rigid body creation and contact resolution. The DOM layer in [js/main.js](/js/main.js), [js/app.js](/js/app.js), [js/render.js](/js/render.js) and [js/interaction.js](/js/interaction.js) owns the frame loop, HUD counters and button wiring, canvas drawing, and pointer and keyboard tools. Simulation modules receive and return plain data, and the DOM layer drives them from browser events and animation frames.

### Repository layout

- [index.html](/index.html) holds the canvas and panel groups for counters, tools, toggles, scenarios and camera.
- [style.css](/style.css) holds the page layout and control styling.
- [serve.py](/serve.py) serves the repository root on 127.0.0.1 at port 8911 by default.
- [check.mjs](/check.mjs) runs the headless deterministic trace over the opening world, presets, scenarios and replay.
- [js/](/js/main.js) holds the ES modules for the world core, cloth, bodies, solver, scenarios, events, clock and DOM layer.
- [docs/](/docs/requirements.md) holds the requirements page and the pages for cloth, bodies, interaction, scenarios and the simulation loop, with the brand logo under `docs/assets/brand/` and a simulation diagram under `docs/diagrams/`.
- [README.md](/README.md) is the root page for the project.

## Data and limits

- Fixed ticks at 120 ticks per second with two substeps per tick advance the world, and the world seed determines seeded placement, so a preset rebuild and a replay reproduce positions at a given tick.
- Named save slots persist scenarios in localStorage under names typed in the scenario name field.
- A saved scenario carries the seed, bodies, particles, constraints, settings, the paused or playing state and format version 1 as JSON.
- The world is two dimensional. The [requirements page](/docs/requirements.md) lists fluid simulation, gas simulation and cloth self-collision outside the playground scope.
- The local server binds 127.0.0.1 at port 8911 by default, and the port accepts a `--port` argument in [serve.py](/serve.py).

## Run your own copy

Requirements:

- Python 3 for [serve.py](/serve.py)
- Node.js for [check.mjs](/check.mjs)
- A browser with JavaScript and canvas support

1. Start the local server from the repository root.

```bash
python3 serve.py
```

The command prints `http://127.0.0.1:8911/` and serves the playground at that address.

2. Open the printed address in a browser.

The page loads with the Opening preset animating on the canvas, and the header shows the counter readout and panel groups.

3. Run the headless check from the repository root.

```bash
node check.mjs
```

The command steps the DOM-free world and exits with status zero after the trace completes without an error.
