# toy-physics

A static physics playground: cloth, soft bodies, ropes and rigid bodies simulated in fixed ticks from one seed, on a single canvas page with no dependencies and no build step.

Drag particles and bodies, add bodies and cloth patches, erase items, pan and zoom the camera, switch between seeded presets (including a 2,000-body Stress preset), save named scenarios in the browser, export them as JSON, and replay recorded input deterministically.

## Run it

```sh
python3 serve.py --port 8913
node check.mjs
```

Open the printed URL in a browser to run the playground. `node check.mjs` runs the headless deterministic check. The page also works straight from plain files at a domain root or under a GitHub Pages sub-path, since every path is relative.

## Documentation

- [Simulation: particles, cloth, soft bodies and ropes](/docs/simulation.md)
- [Rigid bodies, materials, collision and sleeping](/docs/bodies.md)
- [Tools, camera, toggles and keyboard controls](/docs/interaction.md)
- [Presets, saving, import and export, and replay](/docs/scenarios.md)
- [Requirements](/docs/requirements.md)
