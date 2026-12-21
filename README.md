<h1 align="center">toy-physics</h1>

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

The playground simulates a seeded soft-body and rigid-body scene directly from plain files, so it opens in a browser with no build step and no dependencies. The simulation advances in fixed ticks, the readout shows readable counters, and the controls hold at desktop and phone width.

## What exists in the project

- `index.html` holds the page markup.
- `style.css` holds the layout and control styling.
- `js/` holds the simulation, drawing and interface modules.
- `serve.py` serves the page from the repository root for local use.
- `check.mjs` runs headless checks on the world, clock, events and page controls.
- [the playground's requirements](/docs/requirements.md) state the behavior the playground provides.
- [the scenarios documentation](/docs/scenarios.md) describes presets, saving, export, import and replay.

## Features

### Seeded scene

The playground opens on a scene built with seed `1234` so every load starts from the same state. The scene holds a 10 by 6 cloth patch with a pinned top row and three falling circles. Each fixed 1/120 s tick advances the particles under gravity and damping and the bodies under gravity, solves the cloth constraints over two substeps, and holds the scene inside the canvas floor and side walls. The canvas draws the floor, every constraint and particle, and each circle on every frame.

### Fixed ticks and readout counters

Simulation speed follows elapsed time in fixed ticks and ignores the display frame rate. The frame loop catches up at most 5 ticks per frame and resets the accumulator to zero when a whole tick or more remains past that cap. The `Readout` section shows the tick, the mean step time in milliseconds, the frame rate, and the body, particle and constraint counts.

### Panel controls and responsive layout

The control panel sits above the canvas and groups the `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera` sections with a label on each group and visible separation between groups. A section that holds no controls is not shown unless it is the `Readout` section. The `Toggles` section holds the `Pause` button, which reads `Play` and is marked pressed while the simulation is paused, and the `Scenarios` section holds the preset selector, `Reset`, `Replay` and the save, load, export and import controls. Controls show hover, active and focus states, a pressed control shows its pressed state, and the layout holds at desktop and phone width with controls at least 40 px tall.

### Accessibility

Every control carries an accessible name and shows a visible focus outline. Counter and label text uses at least 12 px type at desktop and phone width. When the browser reports `prefers-reduced-motion: reduce`, the page starts paused through the same `Pause` button state.

## Tech stack

| Layer | Technology | Role |
|---|---|---|
| Page markup and styling | HTML and CSS | Provide the page structure, layout and control styling with no build step. |
| Simulation and interface | Browser ECMAScript modules | Advance the world, draw the canvas and wire the controls with no dependencies. |
| Local server | Python 3 standard library (`http.server`) | Serve the repository root on `127.0.0.1` for local use. |
| Headless check | Node.js (`node:fs`) | Run deterministic checks on the world, clock, events and page controls. |

## Architecture

`js/main.js` owns the frame loop and runtime state. `js/world.js` is the DOM-free fixed-tick world, `js/render.js` draws the world on the canvas, and `js/app.js` wires the counters and controls and returns the app controller. `index.html` holds the page structure and `style.css` holds the layout and presentation.

### Repository layout

- [the js folder](/js/) holds the simulation, drawing and interface modules.
- [the docs folder](/docs/) holds the playground's requirements and scenario documentation.
- `index.html`, `style.css`, `serve.py` and `check.mjs` are the root files.

## Data and limits

The page runs from plain files with no backend, network play or external assets. Live simulation state lives in the page and is rebuilt on load and on `Reset`. Named scenarios save in the browser's local storage and can be loaded, exported and imported. All randomness comes from the one seeded generator in `js/rng.js`, and fixed ticks make the simulation deterministic for a given seed. The scene is bounded by the canvas floor and side walls.

## Run your own copy

- Python 3 for the local server.
- Node.js for the headless check.
- A modern browser for the playground.

1. Run the server.

    ```bash
    python3 serve.py
    ```

    The server prints `http://127.0.0.1:8911/`. The optional `--port PORT` argument binds `127.0.0.1` on another port.

2. Open the printed URL in a browser. The canvas shows the seeded cloth patch and falling circles, and the readout counters update.

3. Run the headless check.

    ```bash
    node check.mjs
    ```

    The command prints `ok` and exits 0 when the checks pass.
