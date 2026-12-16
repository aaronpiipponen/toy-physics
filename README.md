<div align="center">

# toy-physics

A static soft-body, cloth and rigid-body physics playground that runs as plain files from the repository root.

</div>

---

**Contents**

- [Run the playground](#run-the-playground)
- [Run the check](#run-the-check)
- [What the page shows](#what-the-page-shows)
- [Repository layout](#repository-layout)
- [Documentation](#documentation)

## Run the playground

Requirements: Python 3 for the local server, and a browser that loads ES modules from a local server.

1. Run `python3 serve.py` from the repository root. The server prints a URL on `127.0.0.1` port `8911`, and `--port PORT` selects another port.
2. Open the printed URL in a browser. The playground loads the opening scene on the canvas beside the control panel. The counters start counting, unless the browser preference `prefers-reduced-motion: reduce` loads the page stopped, where the tick counter holds at 0 until the Play button starts the simulation.

The server uses only the Python standard library and serves the files at the repository root. The page loads its stylesheet and its scripts by relative paths, so the same files run from a local folder and from a hosted sub-path.

## Run the check

Requirements: Node.js.

Run `node check.mjs` from the repository root. The check prints `ok` and exits with status 0 when the opening world replays to identical positions, the fixed tick clock gives identical ticks under two elapsed time batchings, the catch-up cap runs at most five ticks in one frame and clears leftover time at or above one tick, the rolling mean of step times covers the last 60 samples, a saved scenario round trips through serialization, a replay from recorded events reproduces positions at the checked tick, and every control in `index.html` carries an accessible name.

## What the page shows

The canvas draws the floor, cloth patches with their particles and constraints, a soft body loop, a rope, and falling circular bodies over a floor bounce. The side panel groups the readout, the simulation controls and the scenario controls. The readout shows the tick count, the mean step time in milliseconds, the frame rate, and the body, particle and constraint counts. Pause toggles the simulation between running and stopped, with the pressed state visible on the button, Reset rebuilds the selected preset, and Replay rebuilds the current run from its recorded events. The scenario controls select a preset and save, load, export and import scenarios. A browser with `prefers-reduced-motion: reduce` loads the page in the stopped state. The layout holds at phone width with the panel beside a wider canvas and no horizontal scroll.

An unpressed control lightens on hover, and a pressed Pause button keeps its pressed background while hovered. Counter text stays at 12 px or larger, and every control is at least 40 px tall with at least 8 px between controls in a group.

## Repository layout

- `index.html` holds the canvas, the counter readout and the panel groups.
- `style.css` holds the page layout and the control styling.
- `serve.py` serves the repository root from a local static server.
- `check.mjs` runs the headless deterministic check in Node.js.
- `js/main.js` holds the fixed step frame loop, the preset and slot wiring and the page entry point.
- `js/app.js` holds the counter updates, the Pause and Reset wiring and the scenario controls.
- `js/scenarios.js` holds the seeded presets, scenario saving and loading, and replay.
- `js/events.js` holds recorded input events and their application to the world.
- `js/render.js` draws the world state on the canvas.
- `js/world.js` holds the DOM free fixed step world and step loop.
- `js/clock.js` holds fixed tick advancement and step timing statistics.
- `js/cloth.js` holds cloth patches, soft bodies, ropes, pin helpers and constraint solving.
- `js/bodies.js` holds rigid circle and polygon bodies, the materials table and the body step.
- `js/collision.js` holds the spatial hash, the contact tests and the impulse solver.
- `js/rng.js` holds the one seeded generator for the simulation.
- `js/vec2.js` holds pure two dimensional vector helpers.
- `docs/requirements.md` states what the finished playground does.
- `docs/scenarios.md` describes presets, saving, loading, export, import and replay.

## Documentation

[Requirements](/docs/requirements.md) states the behavior of the finished playground, item by item. [Scenarios](/docs/scenarios.md) describes presets, saving, loading, export, import and replay.
