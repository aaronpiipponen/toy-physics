<p align="center">
  <img src="/docs/assets/brand/logo.svg" alt="toy-physics">
</p>

A static soft-body, cloth and rigid-body physics playground that runs in a browser from plain files at the repository root.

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

The playground gives a reader a playable two-dimensional physics scene in a browser, with cloth, soft bodies, ropes and rigid bodies in one canvas. The scene runs from plain files at the repository root, with no build step and no external assets or libraries.

Fixed ticks govern the simulation, so elapsed time produces the same tick sequence on each run. One seeded generator creates the random values in preset builds. The simulation core in `js/world.js` has no DOM dependency, and `check.mjs` imports that core in Node.js. The page loads its stylesheet and scripts by relative paths, so the files run from a local folder and from a hosted sub-path. [Simulation loop](/docs/simulation.md) describes the tick order and the determinism rules.

## What exists in the project

- The page in [`index.html`](/index.html) holds the canvas, the counter readout and the tools, simulation, camera, toggles and scenarios panel groups.
- The stylesheet in [`style.css`](/style.css) holds the page layout and control styling.
- The simulation core in the modules under [`js/world.js`](/js/world.js) holds the fixed step world, the cloth and rigid body models, collision, interaction, rendering and the seeded presets.
- The server in [`serve.py`](/serve.py) serves the repository root as static files.
- The check in [`check.mjs`](/check.mjs) runs the headless deterministic trace.
- The documentation in [`docs/requirements.md`](/docs/requirements.md) states what the finished playground does, with subject pages for cloth, rigid bodies, interaction, scenarios and the simulation loop.

## Features

[Requirements](/docs/requirements.md) states the full behavior item by item. [Cloth, soft bodies and ropes](/docs/cloth.md), [rigid bodies](/docs/bodies.md), [interaction controls](/docs/interaction.md), [scenarios](/docs/scenarios.md) and the [simulation loop](/docs/simulation.md) describe each subject in depth.

### Cloth, soft bodies and ropes

Verlet particles and distance constraints form cloth patches, soft body loops and ropes. A cloth patch has a pinned top row. A rope carries pinned or free ends. Wind applies to particles from world settings, and a constraint breaks when its stretch passes the `stretchLimit` value.

### Rigid bodies and collision

Rigid bodies are circles and convex polygons with angle, angular velocity, mass and inertia from shape and density. A spatial hash broadphase reports candidate pairs, a separating axis test reports contacts, and an impulse solver resolves each contact with friction and restitution from the material pair. Sleeping bodies stop integrating and wake on contact with a moving body or on a grab.

### Interaction, camera and toggles

Pointer tools drag a target, add a body, add a cloth patch and erase an item. Camera controls pan by 48 pixels per press and zoom by a factor of 1.25 or 0.8 around the canvas center. Toggles show and hide trails, collision shapes and the stats counters. Pause, Reset and Replay sit with the simulation controls, and keyboard keys operate the same tools. A browser with the `prefers-reduced-motion: reduce` preference loads the page in the paused state, with the tick counter at 0 until Play starts the simulation.

### Presets, scenarios and replay

Six seeded presets build the opening scenes: Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner and Stress. Reset rebuilds the selected preset at tick zero. Named save slots in `localStorage` store scenarios under names entered in the Slot name control, Export downloads `scenario.json`, and Import reads a JSON scenario file. Replay rebuilds the run from its seed, preset and recorded events and reproduces the positions of the recorded run at that tick.

### Deterministic check

`node check.mjs` builds each preset twice from the seed and compares the serialized positions. The check also compares two worlds after 600 ticks, replays a recorded event sequence at the checked tick, and verifies the fixed tick clock batching, the catch-up cap and the accessible names of the controls in `index.html`. A passing run prints `ok`.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Page | Browser canvas and ES modules | Draws the world and runs the frame loop |
| Simulation | JavaScript modules under `/js/` | Holds the world, cloth, rigid bodies, collision, interaction and rendering |
| Server | Python 3 standard library in `serve.py` | Serves the repository root as static files |
| Check | Node.js running `check.mjs` | Runs the headless deterministic trace |

## Architecture

`js/main.js` owns the frame loop, the preset and slot wiring, the camera buttons and the page entry point. `js/world.js` holds the DOM-free fixed step world, the step loop, serialization, deserialization and the grab pull. `js/clock.js` owns fixed tick advancement and the step timing statistics. `js/render.js` draws the world on the canvas under the camera transform. `js/interaction.js` owns pointer hit testing, the canvas pointer handlers and the camera transform.

### Repository layout

- [`index.html`](/index.html) holds the canvas, the counter readout and the panel groups.
- [`style.css`](/style.css) holds the page layout and the control styling.
- [`serve.py`](/serve.py) serves the repository root from a local static server.
- [`check.mjs`](/check.mjs) runs the headless deterministic check in Node.js.
- [`js/main.js`](/js/main.js) holds the fixed step frame loop, the preset and slot wiring, and the page entry point.
- [`js/world.js`](/js/world.js) holds the DOM-free fixed step world, the step loop, scenario saving and loading, and the grab pull.
- [`js/clock.js`](/js/clock.js) holds fixed tick advancement and step timing statistics.
- [`js/app.js`](/js/app.js) holds the counter updates and the control wiring.
- [`js/render.js`](/js/render.js) draws the world state on the canvas.
- [`js/interaction.js`](/js/interaction.js) holds pointer hit testing, the canvas pointer handlers and the camera transform.
- [`js/cloth.js`](/js/cloth.js) holds cloth patches, soft bodies, ropes, pin helpers and constraint solving.
- [`js/bodies.js`](/js/bodies.js) holds rigid circle and polygon bodies, outlines, materials and the wake rule.
- [`js/collision.js`](/js/collision.js) holds the spatial hash broadphase, separating axis contacts and the impulse solver.
- [`js/events.js`](/js/events.js) holds recorded input events and their application to the world.
- [`js/scenarios.js`](/js/scenarios.js) holds the seeded preset builds and deterministic replay.
- [`js/rng.js`](/js/rng.js) holds the one seeded generator for the simulation.
- [`js/vec2.js`](/js/vec2.js) holds pure two dimensional vector helpers.
- [Documentation pages](/docs/requirements.md) hold the requirements page and the subject pages for cloth, rigid bodies, interaction, scenarios and the simulation loop.

The diagram shows elapsed time entering the fixed tick clock and each tick running its substep sequence before the render.

![Elapsed time feeds a fixed tick clock capped at five ticks per frame. Each tick runs a substep sequence and increments the tick counter before the frame renders. Step durations derive the step timing statistics along a dashed relationship.](/docs/diagrams/simulation-loop.svg)

## Data and limits

Named save slots in `localStorage` hold scenario JSON under a `toy-physics-scenario:` key prefix with the slot name appended. A saved scenario carries the seed, tick, settings, paused state, preset name, particles, constraints and bodies in a format with version 2. Export writes that shape to a download named `scenario.json`, and Import reads a JSON scenario file. Loading or importing data with a format version other than version 2, or with a bad shape, throws an error and the scenario message reports the failure. The seeded generator and the recorded events give replay the same positions at a given tick on each run from the same seed and events. [Scenarios, saving and replay](/docs/scenarios.md) describes the saved shape in full.

The simulation covers two dimensions. The playground has no fluid or gas simulation, no collision between cloth particles, and no backend or network play. The files at the repository root form the complete application, with no build step and no external assets or libraries.

## Run your own copy

Requirements:

- Python 3, for `serve.py`.
- Node.js, for `check.mjs`.
- A browser that loads ES modules from a local server, for the page.

1. Go to the repository root and start the server.

   ```bash
   python3 serve.py
   ```

   The server prints the local URL on port 8911. The `--port` option selects another port, as in `--port 9000`.

2. Open the printed URL in a browser.

   The Opening preset loads on the canvas beside the control panel, and the counters advance from tick 0. A browser with the `prefers-reduced-motion: reduce` preference loads the page paused instead.

3. Run the deterministic check from the repository root.

   ```bash
   node check.mjs
   ```

   The check prints `ok` and exits with status 0 when every trace in the check passes.
