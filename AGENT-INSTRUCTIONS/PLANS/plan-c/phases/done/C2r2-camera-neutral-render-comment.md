## Phase C2r2 - Camera-neutral render comment

**Status:** done.
**Depends on:** C1 (canvas presentation and drag interaction) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-C2.md` (rule 3).
**Gate level:** minimal.

**Frozen contract:**
- `js/render.js` keeps `drawWorld(ctx, world, width, height)`, `KIND_COLORS`, `traceOutline`, its header and all drawing code byte-for-byte unchanged; only the doc comment on the line above `drawWorld` changes.
- The `drawWorld` doc comment in `js/render.js` reads `/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark. */`. `js/render.js` carries no camera transform on this branch.
- `js/main.js`, `check.mjs`, `js/app.js`, `js/events.js`, `index.html`, `style.css`, `docs/` and `README.md` are unchanged; zero test functions are added.
- No configuration key, persisted record or migration is added.
- The camera wording becomes `/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark through the camera. */` in C2 when C2 adds the camera transform.

**Carry-over findings:**
- None.
