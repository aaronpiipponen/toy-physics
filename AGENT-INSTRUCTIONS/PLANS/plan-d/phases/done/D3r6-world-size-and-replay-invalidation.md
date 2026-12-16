## Phase D3r6 - World size and replay invalidation

**Status:** done.
**Depends on:** D3r5 (`phases/done/`), D3r3 (`phases/done/`), D2 (`phases/done/`), and the extension section of `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-C2+plan-d-D3.md`.

## Frozen contract

- Detail-only resolution per the extension section of `plan-c-C2+plan-d-D3.md` (lines 80 to 119). No product code, test, markup, style or `docs/` page changed. The events section of the shared design stands as written.
- The held D3 detail captures `replayBase` in `buildPreset` from the exact local `createWorld` arguments (`const width` and `const height`), never from a canvas re-read at build time or replay time, and `onReplay` passes the captured fields through unchanged.
- Every width and height handed to `createWorld`, `deserializeWorld` or `replayScenario` is the CSS box from `sizeCanvas()`, never a backing store dimension. On this branch the canvas dimensions equal the CSS box; at the release merge the size sites take `box.width` and `box.height`, and the same comparison and clearing sit beside `resizeWorld(world, box.width, box.height)`. That merged wiring is release merge work.
- A size changing resize clears `replayBase` in the handler at `js/main.js:93-97`, so Replay throws the same Reset first message as a load or import. A same size resize and a camera move clear nothing.
- Serializer shape, the eight case events contract and whole event replay copies in the D3 detail are untouched by this phase.
