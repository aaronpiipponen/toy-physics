# Toy Physics Playground

A static physics playground for cloth, soft bodies, ropes and rigid bodies. It runs from plain
files with no build step, no backend and no external dependencies or assets.

The page simulates a seeded world in fixed ticks on an HTML canvas. You can drag particles and
rigid bodies, add bodies and cloth, erase things, pan and zoom the camera, switch seeded presets,
save named scenarios in localStorage, export and import JSON, and replay recorded input.

## Run it

```sh
python3 serve.py
```

Open the printed local URL in a browser. Pass `--port PORT` to choose another port.

## Checks

```sh
node check.mjs
node --check js/main.js
python3 -m py_compile serve.py
git diff --check
```

`node check.mjs` is the headless deterministic check. It builds seeded worlds, checks ids,
outlines, constraints, cloth drape, per-kind overrides, rigid-body settle and stacking, collision
scaling, color distinctness, picking, the drag event sequence, records and replay, scenario
serialization, and the fixed-tick catch-up clock. It also verifies every control in `index.html`
has an accessible name. Run `node --check` once per module in `js/`.

## Controls

The left control panel is grouped into Tools, Toggles, Scenarios and Camera. A selected tool or an
on toggle carries `aria-pressed="true"` and a visibly pressed style.

- Drag holds a grabbed particle or rigid body toward the pointer. Rigid bodies stay live and
  collide while held.
- Add body, Add cloth and Erase place or remove world items through recorded input events.
- Toggles control Pause, Trails, collision Shapes and the Stats readout.
- Scenarios selects a preset, Reset rebuilds it at tick zero, Replay re-runs the recorded events,
  Save and Load use named localStorage slots, and Export and Import move JSON files.
- Camera pans and zooms by a stated step (`PAN_STEP` 60 CSS pixels, `ZOOM_FACTOR` 1.25).
- Keyboard: `Space`/`P` pause, `N`/`.` single-step, `R` reset, `1`–`4` select tools, arrow keys
  pan, and `+`/`-` zoom. Touch pointers use the same tool and drag path as a mouse.

## Presets and colors

Six seeded presets are built from the world seed: Opening, Cloth drape, Rope drop, Ball rain,
Stack corner and a 2,000-circle Stress field. Particles are colored by kind, bodies by material,
and constraints, trails and collision shapes each have their own colors on a dark canvas.

## Documentation

- [Requirements](docs/requirements.md)
- [Simulation: particles, cloth, soft bodies, ropes and pinning](docs/simulation.md)
- [Rigid bodies, materials, collision and sleeping](docs/rigid-bodies.md)
- [Interaction, tools, camera, toggles and keyboard](docs/interaction.md)
- [Scenarios, saving, transfer and replay](docs/scenarios.md)

`js/` holds one ES module per concept. `js/world.js` owns the world, fixed step and
serialization; `js/cloth.js`, `js/bodies.js` and `js/collision.js` own soft and rigid physics;
`js/clock.js` owns the fixed-tick accumulator; `js/render.js` and `js/app.js` own presentation and
input; `js/scenarios.js`, `js/persistence.js` and `js/replay.js` own scenarios and replay.
