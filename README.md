<p align="center"><img src="/docs/assets/brand/logo.svg" alt="toy-physics" width="480"></p>

<p align="center">A static soft-body, cloth and rigid-body physics playground that runs as plain files from the repository root.</p>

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

The playground answers a question about motion that a single screenshot cannot show: how a seeded scene of cloth, soft bodies, falling circles and ropes moves from one tick to the next. It opens on a scene that runs unless the system requests reduced motion, so a browser is enough to watch the simulation and take a copy apart.

Its design rests on a few present facts. Every file is static and sits at the repository root, the browser runs the simulation directly from ES modules, and the page loads its assets from the repository. One seeded generator starts every scene, so the same seed produces the same opening positions. Fixed ticks separate simulation time from display frame rate, and a run rebuilds from its seed and recorded events. Those facts make a scene repeatable, comparable and replayable.

## What exists in the project

- `index.html` holds the page, the readout, the tool and toggle groups, the scenarios group, the camera group and the canvas.
- `style.css` holds the grid layout, panel and control styling, pressed and focus states and the phone media query.
- `js/` holds 17 ES modules for the world, clock, camera, rendering, cloth, rigid bodies, collision, scenarios, events and browser wiring.
- `serve.py` serves the repository root as a local static server.
- `check.mjs` runs the headless check over the world modules, the presets, the saved scenario format, the clock and the page markup.
- `docs/` holds the requirements, architecture, development, controls, scenarios, cloth and rigid-body pages.
- `docs/assets/brand/logo.svg` is the product logo.
- `docs/diagrams/` holds the module map diagram.
- `docs/screenshots/` holds the desktop and phone captures of the opening scene.

## Features

The [architecture page](/docs/architecture.md), [development page](/docs/development.md), [controls page](/docs/interaction.md), [scenarios page](/docs/scenarios.md), [cloth and soft-body page](/docs/cloth.md) and [rigid-body page](/docs/bodies.md) explain these parts in depth.

### Seeded fixed-tick simulation

Seed 1234 builds the opening scene: two 10 by 6 cloth patches hanging side by side, three falling circles, a soft body and a rope. A fixed tick lasts 1/120 second and runs two substeps. A frame runs at most five catch-up ticks and discards the elapsed time past that cap, so a long pause does not create a burst of ticks. Unpinned particles and rigid bodies clamp to the floor and the side walls.

![The playground at desktop width with the Controls panel on the left and the opening scene on the right. The readout shows tick 98, three bodies, 134 particles and 227 constraints, and the two cloth patches, three circles, soft body and rope are visible.](/docs/screenshots/playground-desktop.png)

### Cloth, soft bodies and ropes

Cloth patches, soft-body rings and ropes are particles held by distance constraints. A patch pins its top row, a soft body closes its ring with perimeter and chord constraints, and a rope chains its particles with a pinned or free end. A constraint whose stretch passes the stretch limit tears out of the world. Gravity, wind and pinning decide how the structure moves.

### Rigid bodies and collision

Rigid bodies are circles and convex polygons with mass and inertia from their shape. Three materials, `default`, `rubber` and `ice`, set the friction and restitution of body contacts, and the floor uses its own values. Collision detection pairs candidate bodies, a separating axis test reports contacts, and an impulse solver applies normal and friction impulses. A body that rests below the linear and angular sleep thresholds for 0.5 seconds sleeps, and contact with an awake moving body wakes it.

### Tools and camera

The pointer tools place and remove items on the canvas. **Drag** pulls the nearest target toward the pointer. **Add body** places a body at the view center, and a canvas press places one under the pointer. **Add cloth** adds a patch and **Erase** removes the nearest particle or body. Each camera button pans the view 80 CSS px, and **Zoom in** and **Zoom out** change the zoom by a factor of 1.25 between 0.5 and 4.

### Keyboard controls and touch

The keyboard operates playback and the canvas tools. `P` pauses or plays, `.` advances one tick, `R` resets the world, and the arrow keys move a crosshair 20 CSS px. `G`, `B`, `C` and `E` grab, add a body, add a cloth patch and erase at the crosshair. Touch pointers drag targets, place and remove items and operate the panel buttons, and touch input on the canvas does not scroll the page.

<p align="center"><img src="/docs/screenshots/playground-phone.png" alt="The playground at phone width with the Controls panel in a narrow left column and the opening scene beside it. The readout shows tick 102, three bodies, 134 particles and 227 constraints." width="260"></p>

### Live readout

The **Readout** section shows tick, step ms, fps, bodies, particles and constraints. Step ms is the mean of the 60 most recent step durations, and fps is a smoothed frame rate that moves a share of 0.1 toward each frame-rate sample. The counters use tabular numerals and sit in a fixed region above the tool groups.

### Pause and Reset

**Pause** freezes the simulation and changes its label to **Play**, and **Play** resumes it. **Reset** rebuilds the preset shown in the **Preset** list at tick zero. A `prefers-reduced-motion` setting starts the page paused, and the **Pause** button then reads **Play**.

### Labeled accessible panel

The panel is an `aside` named **Controls**. Each group with controls carries a visible label, and a group with no controls is not shown. The tool and toggle buttons show their selected state with an accent fill, every control has a visible focus outline, and each control is at least 40 CSS px tall. At phone width the panel takes a narrower column and the canvas fills the rest of the page.

### Scenarios and replay

The **Preset** list holds six built-in scenes: **Opening**, **Cloth drape**, **Rope drop**, **Ball rain**, **Stack corner** and **Stress**. **Opening** is selected at page load. Named save slots store scenarios in browser local storage, **Export** downloads the active scenario as `scenario.json`, and **Import** reads a format version 2 file and reports a bad file, a bad shape or another version as an error in the panel. **Replay** rebuilds a scenario from its seed, preset and recorded events and arrives at the same positions.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Page | HTML and CSS | Page markup, grid layout, control states and canvas backdrop |
| Simulation and rendering | Browser JavaScript ES modules, Canvas 2D | Fixed-tick world, cloth and rigid-body steps, collision, camera and drawing |
| Local server | Python 3 standard library in `serve.py`, bound to `127.0.0.1` | Serves the repository root for a browser |
| Headless check | Node.js in `check.mjs` | Deterministic world trace, preset and replay checks, clock checks and accessible-name checks |

The page runs directly from the repository files, and the local server and headless check use the Python and Node standard libraries.

## Architecture

`js/main.js` owns the frame loop, the canvas size, the paused flag and the display settings. `js/world.js` owns the DOM-free world and its fixed step, and `js/clock.js` owns the tick accumulator and step-time statistics. `js/app.js` owns the panel controls, keyboard controls and readout updates. `js/render.js` draws the world, `js/camera.js` owns view pan and zoom, `js/interaction.js` owns pointer and keyboard tools, and `js/scenarios.js` owns presets, save slots and replay. The remaining modules hold cloth, rigid bodies, collision, events, trails and vector helpers. The active world, camera and display state live in browser memory.

The modules divide into the canvas loop, the DOM-free world and the panel wiring, and the diagram shows those parts and their connections.

![The module map. The page loads the main entry point, which drives the world and rendering and mounts the panel controls. The world loads cloth, bodies and collision modules, and the panel calls scenario and interaction code.](/docs/diagrams/module-map.svg)

### Repository layout

- [Index page](/index.html) holds the page markup with the readout, control groups and canvas.
- [Stylesheet](/style.css) holds the layout, control styles, focus states and phone media query.
- [Module folder](/js) holds the 17 simulation, clock, rendering, scenario and wiring modules.
- [Local server](/serve.py) serves the repository root on `127.0.0.1`.
- [Headless check](/check.mjs) holds the deterministic, scenario, clock and accessible-name checks.
- [Requirements](/docs/requirements.md) lists the behavior the playground provides.
- [Development page](/docs/development.md) maps the repository, module ownership and change points.
- [Architecture page](/docs/architecture.md) describes the system parts and their responsibilities.
- [Brand assets](/docs/assets/brand/logo.svg) holds the product logo.
- [Module map](/docs/diagrams/module-map.svg) shows the module relationships.
- [Screenshots](/docs/screenshots/playground-desktop.png) holds the desktop and phone captures.

## Data and limits

- Every file is static and served from the repository root.
- The active world, camera and display settings live in browser memory.
- Named save slots live in the browser's local storage.
- A saved scenario carries format version 2, and an import of another version fails with an error in the panel.
- The world starts from seed 1234, and every preset builds from that seed.
- A fixed tick lasts 1/120 second and runs two substeps.
- One frame runs at most five catch-up ticks and discards elapsed time past the cap.
- The floor sits 24 CSS px above the bottom of the canvas.
- A canvas resize sets the world to the canvas size and clamps every particle and body inside the walls, with a body velocity turned back inside.
- The fps counter smooths each sample by a factor of 0.1, and step ms averages the 60 most recent samples.

## Run your own copy

Requirements:

- Python 3 for the local server
- Node.js for the headless check
- A web browser for the playground

1. Start the local server from the repository root:

   ```bash
   python3 serve.py
   ```

   The command serves the repository root, prints `http://127.0.0.1:8911/` and waits until stopped with Ctrl+C.

2. Open the printed address in the browser. The opening scene appears, the **Readout** counters advance while the simulation plays, and **Pause** and **Reset** control it. A browser with reduced motion starts paused, and **Play** starts the simulation.

3. For another port, pass it to the server:

   ```bash
   python3 serve.py --port 9000
   ```

   The command serves the repository root on port 9000 and prints its address.

4. Run the headless check from the repository root:

   ```bash
   node check.mjs
   ```

   The command prints `ok` after the world, preset, replay, clock and accessible-name checks pass.
