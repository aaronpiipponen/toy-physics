## Phase E6 - Survey wording fixes

**Status:** done.
**Depends on:** E3 (`phases/done/E3-documentation-and-release-polish.md`).

`check.mjs` carries a purely descriptive comment naming the clock batching, catch-up cap, rolling mean and accessible-name blocks, with no merge-state or independence assertion and no assertion, import, statement or ordering change. `README.md` qualifies the counting start for the `prefers-reduced-motion: reduce` paused start (tick counter holds at 0 until Play) and names the catch-up cap and rolling-mean blocks in its check description. Behaviour is identical.
