# toy-physics

A static soft-body and cloth and rigid-body physics playground that runs as plain files from the repository root.

---

**Contents**

- [Run the playground](#run-the-playground)
- [Run the checks](#run-the-checks)
- [What the page shows](#what-the-page-shows)
- [Requirements](#requirements)

## Run the playground

Requirements:

- Python 3, for `serve.py`.
- A browser with ECMAScript module support, for the page.
- Node.js, for the headless checks in [Run the checks](#run-the-checks).

Steps:

1. Run `python3 serve.py` from the repository root. The command prints `http://127.0.0.1:8911/`.
2. Open the printed URL in a browser. The canvas shows the scene and the tick counter advances.
3. To use another port, add `--port PORT`, for example `python3 serve.py --port 9000`. The command prints `http://127.0.0.1:9000/`.

## Run the checks

Run `node check.mjs` from the repository root. The command prints `ok` when the headless checks pass.

```sh
node check.mjs
```

## What the page shows

The canvas draws a seeded physics scene. The simulation advances in fixed ticks. The header counters report the tick, the step time in milliseconds, the frame rate, the body count, the particle count and the constraint count. Pause toggles the simulation between paused and playing. The button label reads Pause while playing and Play while paused, and the pressed state shows on the button. Reset rebuilds the opening scene. A browser reduced-motion setting starts the page paused, with the Play label shown.

## Requirements

[Requirements](/docs/requirements.md) states the requirements for the playground.
