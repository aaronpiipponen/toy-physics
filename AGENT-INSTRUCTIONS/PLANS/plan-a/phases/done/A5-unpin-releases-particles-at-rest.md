## Phase A5 - User-review remediation: unpin releases particles at rest

**Status:** done.

**Frozen contract:**
- `unpinParticle(world, particle)` in `js/cloth.js` sets `particle.pinned = false` and assigns `particle.previous = { ...particle.position }`, a new object separate from `particle.position`, so the next integration step reads zero velocity and starts the particle from rest. Its signature is unchanged and `pinParticle` is unchanged.
- No second pin or unpin path, velocity field or helper exists. Recorded `"pin"` and `"unpin"` events still call `pinParticle` and `unpinParticle` through `js/events.js`.
- `check.mjs` proves through the recorded-event path that a moving rope particle pinned via `recordEvent` holds its position while `previous` stays stale, and that `applyEvent` unpin copies the current position into a new `previous` object and the next step leaves the particle at its held position. The script prints `ok`, adds 0 test functions and keeps every existing assertion.
- `docs/cloth.md` states that `unpinParticle(world, particle)` sets `particle.pinned` to false and copies `particle.position` into `particle.previous`, so the next step starts the particle from rest, and its `check.mjs` description lists release from rest when a moving pinned particle is unpinned.
- Gate: standard. Fast gate (`node check.mjs`, `node --check js/cloth.js`, `python3 -m py_compile serve.py`, `git diff --check`) and the browser load gate at desktop and phone widths pass.
