## Phase E4r - Check script blocks independent

**Status:** done.
**Depends on:** E1 and E2 frozen contracts (`phases/done/E1-performance-counts-and-the-stress-preset.md`, `phases/done/E2-responsive-layout-and-accessibility.md`). The shared design for this resolution is `PLANS/shared/plan-e-coding-done+plan-a-coding-done.md`.

`check.mjs` declares the clock batching, catch-up cap and rolling mean blocks, and the accessible-name block after them, independent and merge-ready in a four-line comment immediately before the clock batching block. Each block reads only the imports, the snapshot helper above, and the worlds, clocks and values it creates for itself. Every assertion, import and the single final `console.log("ok");` stay unchanged. Unioning the imports and keeping every block from both plans belongs to the release merge, per the shared design.
