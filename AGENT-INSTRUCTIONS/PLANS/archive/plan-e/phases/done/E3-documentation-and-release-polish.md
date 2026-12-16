# E3 - Documentation and release polish (done)

## Frozen contract

- `README.md` presents the playground in one header sentence, gives Contents links to its Run the playground, Run the checks, What the page shows and Requirements sections, and states the run commands `python3 serve.py` (with its `--port PORT` option and the printed `http://127.0.0.1:<port>/` URL) and `node check.mjs`.
- `README.md` links `/docs/requirements.md` as its only documentation link. No logo, badge, license section, screenshot or architecture diagram appears, because the repository holds none of those assets.
- The README names only controls and counters present on this branch: the tick, step time in milliseconds, frame rate, body, particle and constraint counters, and the Pause and Reset buttons. It presents no tool, scenario, save or replay control.
- The page loads with zero console errors at desktop width 960 by 540 and at phone width 390 by 844, with the tick counter advancing at both widths.

## Invariants later phases depend on

- A later phase that adds a control or counter to `index.html` updates the What the page shows paragraph in `README.md` in the same change, so every named control exists on the branch.
- The README departs from `README-GUIDE.md` by omitting the Why it exists, Features, Tech stack, Architecture and Data and limits sections, and by placing the Run sections first. A later README rewrite revisits those departures instead of assuming the guide order.
