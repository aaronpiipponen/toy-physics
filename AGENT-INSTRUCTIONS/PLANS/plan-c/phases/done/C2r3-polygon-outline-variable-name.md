## Phase C2r3 - Polygon outline variable name

**Status:** done.
**Depends on:** C1 (`phases/done/C1-canvas-presentation-and-drag-interaction.md`) and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-c-C2.md` (rules 2 and 5).
**Gate level:** minimal.

**Frozen contract:**
- `check.mjs` declares the top-level polygon outline object as `const outlineSquare = { kind: "polygon", points: [...] };` and passes `outlineSquare` to both `outlineContains` assertions (an interior point is contained and an outside point is not contained).
- Every other line, assertion, error message, import, ordering, header comment and the single final `console.log("ok");` in `check.mjs` is unchanged.
- `check.mjs` declares no top-level `square`; the name `square` belongs to plan-b's polygon vertices at the release merge.
- `js/interaction.js`, `js/render.js`, `js/app.js`, `js/main.js`, `js/events.js`, `index.html`, `style.css`, `serve.py`, `docs/` and `README.md` are unchanged by this phase. Zero test functions are added or deleted.
- No configuration key, persisted record or migration is added.
- `node check.mjs` prints `ok`, and the fast gate passes with no conditional or slow gate required.

**Carry-over findings:**
- None.
