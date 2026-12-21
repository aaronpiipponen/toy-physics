# Running the playground

This page gives the commands to serve the playground locally and run its headless check.

The playground runs from plain files at the repository root with no install or build step.

## Prerequisites

- Python 3 for the local server.
- Node.js for the headless check.
- A modern browser for the playground.

## Local server and check

1. Start the local server from the repository root.

    ```bash
    python3 serve.py
    ```

    The command prints `http://127.0.0.1:8911/`. The command `python3 serve.py --port PORT` binds `127.0.0.1` on another port and prints its URL.

2. Open the printed URL in a browser.

    The canvas shows the opening scene and the **Readout** counters update while the scene runs.

3. Run the headless check.

    ```bash
    node check.mjs
    ```

    The command prints `ok` and exits 0 when the checks pass.

4. Check the page at desktop width and at phone width.

    The canvas shows the scene and the controls operate at both widths.
