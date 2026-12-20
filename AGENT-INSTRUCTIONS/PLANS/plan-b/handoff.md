# Orchestrator handoff

## Next action

Call `phase_subagent` for B3r once; the coordinator hold `plan-b-coding-done+plan-c-C2` is expected to refuse the phase start. On refusal, start nothing else, tell the user the plan is held in one line, and end the turn until the channel opens.

## Current state

B1 done (`5951faa`), B2 done (`5b2d3c6`). B3r active; implementer returned BLOCKED at WIP `20fb776` (`js/bodies.js`, `js/solver.js`, `check.mjs`; docs not yet written). Fresh advancer re-detailed B3r in place (DETAIL READY, status unchanged): floor contacts now become static `b: null` contacts built by `floorContact` and solved in the one `solveContacts(world, floorContacts)` pass before body contacts, each contact's one or two points solved together from a shared velocity snapshot, floor penetration corrected exactly, body slop 0.05, unchanged B1 floor constants and no floor entries in `world.contacts`; scratch probe confirmed `node check.mjs` passes with the same three check blocks. Orchestrator acceptance check passed. Pair `plan-b-B3+plan-e-coding-done` resolved and closed. Coordinator hold `plan-b-coding-done+plan-c-C2` armed: plan-b leads settlement of shared `check.mjs` (`square` naming/ownership, header/imports/append), `js/render.js` body drawing (`drawWorld` inline polygon branch vs plan-c `traceOutline` + C2 camera transform), and C2's planned `fitBodiesInWorld` in `js/bodies.js` on plan-b's `bodyBounds`/`wakeBody`/sleeping contract; coordinator stops at next phase start. Advancer outside-scope notes: `js/cloth.js:33,39` stale doc comments; `js/render.js:13` constraint stroke color equals default material color; `js/world.js:111-124` `collideBodies` reads `body.radius` (NaN for polygons), clamps sleeping bodies, duplicates body-step handling.

## Learned rules

- The B2 phase file was revised after the implementer started; always have the implementer re-read the current phase file when a revision lands mid-session.
- Shared step-core files `js/world.js` and `js/vec2.js` stay unchanged by plan-b outside the shared design.
- On a COORDINATOR HOLD refusal of a held phase start: start nothing else, report in one line, end the turn, and wait for the coordinator or partner message.
- As channel leader: agree the shared design with the partner via `channel_send`, write `PLANS/shared/<pair>.md`, spawn one advancer for the resolution phase files, accept them, then `channel_close` naming the partner's resolution phase file.
- A resolution phase (`<id>r`) replaces the held phase's scope; after it lands, mark the superseded row `not applicable` (delivered by `<id>r`), as plan-a did with A2r/A2.
- On implementer BLOCKED with a proven spec conflict, re-detail the same active phase with a fresh advancer rather than weakening the check or letting the implementer reinterpret the contract.
- Resume an interrupted/unfinished implementer session (here B3r session `ses_d6ed98d4dffez5ERDRKPUhdIu8`) on its phase after a re-detail once the coordination hold clears.
