<p align="center">toy-physics</p>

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

toy-physics is a browser playground for watching seeded cloth and falling circles move under a fixed tick. It runs from plain files with no build step, dependency, backend or external asset, and its one seeded generator and fixed ticks make the opening scene repeatable.

## What exists in the project

- `index.html` holds the page with the readout and control panel.
- `style.css` holds the layout, control states and canvas backdrop.
- `js/` holds 10 ES modules for the simulation, clock, rendering and wiring.
- `serve.py` serves the repository root as a local static server.
- `check.mjs` runs the headless deterministic check and accessible-name assertion.
- `docs/requirements.md` lists the requirements for the playground.

## Features

The [requirements list](/docs/requirements.md) states what the playground does.

### Seeded fixed-tick simulation

Seed 1234 builds the opening scene: a 10 by 6 cloth patch with a pinned top row and three falling circles. A fixed tick lasts 1/120 second and runs two substeps. Elapsed time drives the ticks independent of the display frame rate, and each frame runs at most 5 catch-up ticks and drops leftover time past the cap. Circles bounce on the floor and particles and circles stay inside the floor and side walls. The opening layout is placed from the world width and height, and a floor line marks the boundary above the bottom edge of the canvas.

### Live readout

The **Readout** section shows tick, step ms, fps, bodies, particles and constraints. Step ms is the mean of the newest 60 step durations, and fps is the smoothed frame rate. The outputs use tabular numerals.

### Pause and Reset

**Pause** freezes the simulation while its button shows the pressed accent and reads **Play**, and **Play** resumes the simulation. **Reset** rebuilds the seeded opening scene. A `prefers-reduced-motion` setting starts the page paused.

### Labeled accessible panel

The panel is an `aside` named **Controls**. It shows a labeled section for each group that holds controls, and a group with no controls is not shown. **Pause** sits under **Toggles** and **Reset** under **Scenarios**. Every control carries an accessible name, a visible focus outline, hover and active colors and at least 40 px height. The page holds at phone width with no horizontal scroll, and the canvas fills the larger stage area.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Page | HTML and CSS with no framework | Page markup, layout, control states and canvas backdrop |
| Simulation and rendering | Plain JavaScript ES modules in `js/` | Fixed-tick world, cloth constraints, falling circles, clock, canvas drawing and panel wiring |
| Local server | Python 3 standard library in `serve.py` | Serves the repository root on `127.0.0.1` |
| Headless check | Node.js in `check.mjs` | Deterministic world trace, timing checks and accessible-name assertion |

No dependency is pinned and no build step runs.

## Architecture

`js/main.js` owns the frame loop, runtime timing state and canvas sizing. `js/world.js` owns the DOM-free fixed-step world, `js/clock.js` owns the tick accumulator and step-time statistics, and `js/app.js` owns the HUD writes and the **Pause** and **Reset** wiring. `js/render.js` draws the world on the canvas. `js/cloth.js`, `js/bodies.js`, `js/events.js`, `js/vec2.js` and `js/rng.js` hold the simulation parts and helpers. `style.css` owns the page and panel presentation, and all world state lives in browser memory.

### Repository layout

- [Index page](/index.html) holds the page markup with the readout and control panel.
- [Stylesheet](/style.css) holds the page layout, control styles and canvas backdrop.
- [Module folder](/js) holds the simulation, clock, rendering and wiring modules.
- [Local server](/serve.py) serves the repository root locally.
- [Headless check](/check.mjs) holds the deterministic and accessible-name check.
- [Requirements](/docs/requirements.md) holds the requirements list.

## Data and limits

Every file is static and served from the repository root. The page uses no network service, browser storage or external asset. The world starts from seed 1234, lives in browser memory, and holds a 10 by 6 cloth patch and three falling circles. **Reset** or a page reload rebuilds the seeded opening scene. The world clamps particles and circles to its floor and side walls, and the simulation advances at fixed ticks up to the catch-up cap.

## Run your own copy

Requirements:

- Python 3 for the local server
- Node.js for the headless check
- A web browser

1. Start the local server:

   ```bash
   python3 serve.py
   ```

   The command serves the repository root, prints `http://127.0.0.1:8911/` and waits until stopped with Ctrl+C. Open that address in the browser to see the **Readout** counters advance beside the cloth patch and falling circles, with **Pause** and **Reset** controlling the simulation. `python3 serve.py --port <port>` serves the root on another port and prints its address.

2. Run the headless check:

   ```bash
   node check.mjs
   ```

   The command prints `ok` after the seeded deterministic trace and the accessible-name assertion pass.
