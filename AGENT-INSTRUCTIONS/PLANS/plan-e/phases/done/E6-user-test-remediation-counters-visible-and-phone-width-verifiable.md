# E6 - User-test remediation: counters visible and phone width verifiable (done)

## Frozen contract

- `check.mjs` asserts all six counter ids (`counter-tick`, `counter-step`, `counter-fps`, `counter-bodies`, `counter-particles`, `counter-constraints`) exist in `index.html` and are read via `getElementById` in `js/app.js`, throwing an error naming the missing id. A dropped counter id or its wiring fails the headless check.
- The browser-load gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md` requires a served-tree identity preflight before any browser evidence: fetch the page at the configured `base_url` and compare it byte for byte with the worktree `index.html`. On mismatch, stop and report the bound port, the listener pid and its working directory, and never kill that listener.
- At the configured `base_url` served from this worktree, the header shows tick, step (decimal ms), fps (non-zero while running), bodies, particles and constraints, the tick advances, and Pause toggles tick advance, at desktop width and at phone width 390 by 844 with no horizontal overflow and no overlapping counters.

## Invariants later phases depend on

- A UT run or browser gate against the configured `base_url` holds the `toy-physics-serve` lock, proves the served page matches this worktree's `index.html` before opening it, starts only its own `serve.py` and stops only its own recorded pid, and never stops or signals a foreign listener on the port.
- The counter ids in `index.html` and their `getElementById` reads in `js/app.js` stay paired: renaming or dropping either side fails `node check.mjs`.
