## Phase E3 - Documentation and release polish

**Status:** done.
**Depends on:** E5 (`phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`).

`README.md` presents the playground and states how to run it and its check: `python3 serve.py` binds `127.0.0.1` on port `8911` by default with `--port PORT` selecting another port, and `node check.mjs` prints `ok` on the deterministic replay, clock batching and accessible-name assertions. The README describes only what this branch renders: the tick, step ms, fps, bodies, particles and constraints counters, Pause and Reset, the reduced-motion stopped start, the hover and pressed states, and the phone-width layout. Its repository layout list names every file under `js/` on this branch, and its Documentation section links `/docs/requirements.md`. Reader departures from the README guide are forced by absent assets: no logo, badge block, screenshot, diagram or license section exists on this branch, and the HTML centred header follows the README guide against the plain Markdown rule. The page loads with zero console errors at 960 by 540 and at 390 by 844 with counters moving at both widths.
