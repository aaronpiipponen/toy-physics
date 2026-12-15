## Phase A2r - Check script blocks independent (done)

**Frozen contract:**

- `check.mjs` declares the assertion blocks after the replay loop independent and merge-ready in three comment lines immediately before the pinned-particle block. Each block reads only the opening worlds it captures or builds and keeps its own internal order.
- The declared region covers the blocks after the replay equality assertions: A2 kind-count and closed-loop assertions reading `first`, the pinned-particle block, the all-constraints-within-rest block, and the zero-gravity override block building its own world.
- No assertion, import or `console.log` line changed. Exactly one final `console.log("ok");` stays the last line. No `js/clock.js` or `node:fs` import exists.
- The release merge unions the imports and keeps every block from both plans by the shared design.
