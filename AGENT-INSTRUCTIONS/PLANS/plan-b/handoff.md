# Orchestrator handoff

## Next action

Run a fresh phase-advancer in DETAIL ACTIVE mode to re-detail B3r against the implementer's proven spec conflict (floor contact before `solveContacts`, floor outside `world.contacts`, restitution threshold 1, gravity step 3.75 px/s make the prescribed three-box stack never sleep), then after DETAIL READY call `phase_subagent` for B3r once; the coordinator hold `plan-b-coding-done+plan-c-C2` is expected to refuse that phase start and I stop to wait for the channel.

## Current state

B1 done (`5951faa`), B2 done (`5b2d3c6`), B3r active, implementer returned BLOCKED with WIP commit `20fb776` (`js/bodies.js`, `js/solver.js`, `check.mjs`; `docs/bodies.md` not written). Proven conflict: with the prescribed order floor contact runs before `solveContacts` and floor is outside `world.contacts`; `gravityY * dt = 3.75` while `SLEEP_LINEAR_SPEED = 1` and `RESTITUTION_SPEED = 1`, so the three-box stack injects energy through box-box restitution and bottom floor bounce and never reaches the sleep threshold; the stack check fails (`stack box drifted sideways`, all boxes awake). Other new blocks pass (materials, off-center impulse, twin determinism, rubber/ice, held-body collision). Pair `plan-b-B3+plan-e-coding-done` resolved and closed. New coordinator hold `plan-b-coding-done+plan-c-C2` armed: plan-b leads settlement of shared `check.mjs` (`square` naming/ownership, header/imports/append), `js/render.js` body drawing (`drawWorld` inline polygon branch vs plan-c `traceOutline` + C2 camera transform), and C2's planned `fitBodiesInWorld` in `js/bodies.js` on plan-b's `bodyBounds`/`wakeBody`/sleeping contract; the coordinator stops me at my next status change or phase start. Advancer outside-scope notes for later cleanup: `js/cloth.js:33,39` stale doc comments; `js/render.js:13` constraint stroke color equals default material color; `js/world.js:111-124` `collideBodies` reads `body.radius` (NaN for polygons), clamps sleeping bodies, and duplicates body-step handling.

## Learned rules

- The B2 phase file was revised after the implementer started; always have the implementer re-read the current phase file when a revision lands mid-session.
- Shared step-core files `js/world.js` and `js/vec2.js` stay unchanged by plan-b outside the shared design.
- On a COORDINATOR HOLD refusal of a held phase start: start nothing else, report in one line, end the turn, and wait for the coordinator or partner message.
- As channel leader: agree the shared design with the partner via `channel_send`, write `PLANS/shared/<pair>.md`, spawn one advancer for the resolution phase files, accept them, then `channel_close` naming the partner's resolution phase file.
- A resolution phase (`<id>r`) replaces the held phase's scope; after it lands, mark the superseded row `not applicable` (delivered by `<id>r`), as plan-a did with A2r/A2.
- On implementer BLOCKED with a proven spec conflict, re-detail the same active phase with a fresh advancer rather than weakening the check or letting the implementer reinterpret the contract.
