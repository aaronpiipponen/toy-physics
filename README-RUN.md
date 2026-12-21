<p align="center">
  <img src="/docs/assets/brand/logo.svg" alt="toy-physics" width="440">
</p>

<p align="center">A static soft-body, cloth and rigid-body physics playground that runs from plain files at the repository root.</p>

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

The playground explores cloth, soft-body loops, ropes and rigid-body collision in one two-dimensional canvas that opens from plain files at the repository root. Scenes build from a seed, the simulation advances in fixed ticks, and the readout reports the cost and counts of the running scene.

## What exists in the project

- [index.html](/index.html) holds the page markup, the grouped control panel and the canvas.
- [style.css](/style.css) holds the page layout and control styling.
- [js](/js/) holds the simulation, drawing, interaction and scenario modules.
- [serve.py](/serve.py) serves the page from the repository root on `127.0.0.1`.
- [check.mjs](/check.mjs) runs the headless deterministic check.
- [the docs folder](/docs/) holds the documentation pages, the [documentation overview](/docs/README.md) and the [requirements](/docs/requirements.md).

## Features

The [playground documentation](/docs/README.md) describes each feature and its modules in detail.

### Seeded opening scene

The playground opens on a scene built from seed `1234` so every load starts from the same state. The opening scene holds two pinned cloth patches of 10 columns by six rows at a 28 px spacing, three falling circles, a soft-body loop of 10 particles with its top particle pinned, and a rope of eight particles with its first particle pinned. The simulation advances in fixed ticks of 1/120 s with two substeps each, under gravity, damping and a wind force that cycles in strength.

### Cloth, soft bodies and ropes

Cloth patches, soft-body loops and ropes connect particles with distance constraints so flexible material deforms under gravity and wind. A cloth patch is a grid with a pinned top row, a soft-body loop joins its particles around a ring with cross-loop constraints, and a rope is a hanging chain with pinned or free ends. Each constraint solves toward its rest length over the iteration count in the world settings. A constraint breaks when its extension passes the 8 px stretch limit, and runtime actions pin and unpin particles.

### Rigid bodies and collision

Rigid circle and convex polygon bodies move under gravity and damping and collide through a spatial hash broadphase, a separating axis contact test and an impulse solver. Each body carries mass and inertia from its shape and density and names one of four materials, `default`, `wood`, `stone` and `rubber`, each with its own color, friction coefficient and restitution coefficient. Contacts combine the material pair, apply friction and restitution, separate overlapping bodies and resolve in ascending body-id order. A body sleeps once it rests below the speed thresholds and wakes on contact with a moving body, on a grab or on an erase action.

### Canvas tools and camera

The **Tools** group and canvas let a visitor select **Drag** to pull a particle or body toward the pointer, **Add body** to place a circle, **Add cloth** to place a pinned cloth patch, or **Erase** to remove the item under the pointer. Camera controls pan the view by 60 CSS pixels per press and zoom by a factor of 1.25 about the canvas center between 0.5 and 4, and pointer presses map through the camera to world points. Touch pointers operate the canvas and every control, and keyboard shortcuts cover pause, single-tick advance, reset and the pointer tool actions at the view center.

### Toggles and readout counters

The **Toggles** group holds **Pause**, **Trails**, **Collision shapes** and **Stats** so a viewer can stop the run, show recent-position trails or collision outlines, and show or hide the **Readout**. **Pause** switches its label to **Play** and its pressed state while the simulation is paused. The **Readout** shows the tick count, mean step time in milliseconds, frame rate, and body, particle and constraint counts. The frame loop advances the simulation at fixed ticks while capping catch-up at five ticks per frame.

### Presets, saving and replay

The **Scenarios** group builds six presets, **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**, from the world and seed so a preset and seed always build the same scene. Named slots store the active scenario in browser local storage, and the export and import controls write and read a JSON scenario record. The record carries the format version, seed, tick, settings, particles, bodies, constraints, preset name and paused state. **Import** validates a file before replacing the live scene and shows an alert when the shape, version or preset is rejected. **Replay** rebuilds a run from its seed and applies the recorded input events at their ticks, so replaying the same record produces identical positions.

### Responsive accessible panel

The control panel groups the **Readout**, **Tools**, **Toggles**, **Scenarios** and **Camera** sections above the canvas with a label on each group. Every control carries an accessible name and a visible focus outline, controls are at least 40 px tall, and text is at least 12 px at desktop and phone width. The panel wraps its sections and controls at phone width, and a browser `prefers-reduced-motion: reduce` preference starts the page paused with the **Play** button in its pressed state.

### Headless deterministic check

The headless check exercises the browser modules under Node.js so it verifies simulation behavior from the command line. It compares seeded builds, presets, replay, cloth drape, wind motion, body collision, sleeping, camera actions, pointer and keyboard lookup, scenario records, trails and the page's control markup.

## Tech stack

| Layer | Technology | Role |
|---|---|---|
| Page markup and styling | HTML and CSS | Hold the page structure, grouped control panel, canvas and responsive layout. |
| Simulation and interaction | Browser ECMAScript modules | Run the modules under `js/` for the fixed-step world, drawing, tools, camera and scenarios. |
| Local server | Python 3 standard library (`http.server`) | Serve the repository root on `127.0.0.1` for local use. |
| Headless check | Node.js | Run `check.mjs` against the simulation modules with `node:fs`. |

## Architecture

`index.html` and `style.css` hold the page structure and presentation. `js/main.js` owns the frame loop and the runtime state that drives the live run, `js/app.js` wires the panel controls and readout and returns the app controller, `js/world.js` owns the DOM-free fixed-step world and its step loop, and `js/render.js` draws the world, trails and collision shapes on the canvas.

The architecture diagram shows how the page's logical parts relate, with the panel controls connecting through the app controller to the frame loop and the world step running cloth constraints, rigid bodies, the spatial hash broadphase, narrowphase contact detection and the impulse solver.

![Panel controls connect through the app controller to the frame loop, and the world step runs cloth constraints, rigid bodies, the spatial hash broadphase, narrowphase contact detection and the impulse solver.](/docs/diagrams/page-architecture.svg)

### Repository layout

- [js](/js/) holds the simulation, drawing, interaction and scenario modules.
- [docs](/docs/) holds the documentation pages, the architecture diagram and the brand logo.
- [index.html](/index.html), [style.css](/style.css), [serve.py](/serve.py) and [check.mjs](/check.mjs) are the root files.

## Data and limits

The playground runs from plain files in a browser with no backend, network play or external assets. Live simulation state lives in the page and rebuilds on load, on **Reset** and on preset selection. Named scenarios save in browser local storage under `scenario:` keys, and exported and imported scenarios are JSON files. All randomness comes from the single seeded generator in `js/rng.js`, and fixed ticks make the simulation deterministic for a given seed and input record. The scene is two-dimensional and bounded by the canvas floor and side walls.

## Run your own copy

- Python 3 for the local server.
- Node.js for the headless check.
- A modern browser for the playground.

1. Start the local server from the repository root.

    ```bash
    python3 serve.py
    ```

    The command prints `http://127.0.0.1:8911/`. The optional `--port PORT` argument binds `127.0.0.1` on another port and prints its URL.

2. Open the printed URL in a browser.

    The canvas shows the seeded opening scene and the **Readout** counters update while the scene runs.

3. Run the headless check.

    ```bash
    node check.mjs
    ```

    The command prints `ok` and exits 0 when every check passes.

The full procedure is on [Running the playground](/docs/running.md).
