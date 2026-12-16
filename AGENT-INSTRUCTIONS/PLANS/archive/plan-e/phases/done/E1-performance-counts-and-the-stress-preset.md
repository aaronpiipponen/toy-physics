## Phase E1 - Performance counts

**Status:** done.
**Depends on:** none (starting tree).

The HUD in `header.hud` shows a `step` counter (rolling mean of the last 60 step durations, in milliseconds, two decimal places) and an `fps` counter (rounded mean frame rate) beside the tick counter. Fixed ticks follow elapsed time through the named catch-up cap of 5 ticks per frame, with leftover time dropped when capped. Timing state stays in the frame loop, off the world, and is never saved. The clock module is DOM-free, so the headless check imports it in Node. Identical tick counts give identical positions however elapsed time is batched per frame.
