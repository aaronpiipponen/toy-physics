# Orchestrator handoff

## Next action

Run the review-and-advance advancer for B3r with the implementer receipt; expect B3r done, superseded B3 marked `not applicable`, and the plan reported ready for the closing survey `SV`.

## Current state

B1 done (`5951faa`), B2 done (`5b2d3c6`), B3r active with implementer receipt `5b2d3c6..29ce0f5`: all fast gates pass, browser load gate passed on own port 8932 under the serve lock (8912 held by another listener, not stopped; own PID stopped), 3 review passes clean, test budget 0/0, `docs/bodies.md` created, `js/world.js`/`js/vec2.js`/`js/render.js`/`js/spatialHash.js`/`js/sat.js` unchanged. Pairs `plan-b-B3+plan-e-coding-done` and `plan-b-coding-done+plan-c-C2` resolved and closed with shared designs in `PLANS/shared/`. Advancer outside-scope notes: `js/world.js:111` `collideBodies` uses `body.radius` (no-op for polygons), clamps sleeping bodies, duplicates body-step handling; `js/cloth.js:33,39` stale doc comments; `js/render.js:13` constraint stroke color equals default material color on plan-b branch. B3r's implementer also made material-name guards own-property checks so prototype keys throw.

## Learned rules

- The B2 phase file was revised after the implementer started; always have the implementer re-read the current phase file when a revision lands mid-session.
- Shared step-core files `js/world.js` and `js/vec2.js` stay unchanged by plan-b outside the shared design.
- On a COORDINATOR HOLD refusal of a held phase start: start nothing else, report in one line, end the turn, and wait for the coordinator or partner message.
- As channel leader: agree the shared design with the partner via `channel_send`, write `PLANS/shared/<pair>.md`, spawn one advancer for the resolution phase files, accept them, then `channel_close` naming the partner's resolution phase file.
- A resolution phase (`<id>r`) replaces the held phase's scope; after it lands, mark the superseded row `not applicable` (delivered by `<id>r`), as plan-a did with A2r/A2.
- On implementer BLOCKED with a proven spec conflict, re-detail the same active phase with a fresh advancer rather than weakening the check or letting the implementer reinterpret the contract.
- Resume an interrupted/unfinished implementer session on its phase after a re-detail once the coordination hold clears.
