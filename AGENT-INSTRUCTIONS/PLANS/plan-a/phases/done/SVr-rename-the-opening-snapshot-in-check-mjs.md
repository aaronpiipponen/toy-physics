## Phase SVr - Rename the opening snapshot in check.mjs (done)

**Frozen contract:**

- `check.mjs` declares `openingTickZero` for the opening-scene particle positions, captured before the 600-tick stepping loop.
- The pinned-particle comparison in `check.mjs` reads `openingTickZero[index]`.
- No other name refers to that snapshot in `check.mjs`. Every assertion, import, block order, and captured value matches the pre-rename script.
