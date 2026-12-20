# Orchestrator handoff

## Next action

Closing survey `SV` is active: dispatch area `ops-scout`s (body modules, step/render/docs, tests/gates), then one cross-check `ops-scout`, write the dated survey note in `findings/`, run the final browser load, report the survey to the user for acceptance, then the user-story writer for `UT`.

## Current state

B3r done (`29ce0f5`, compressed to `phases/done/B3r-impulse-solver-friction-and-stacks.md`); superseded B3 `not applicable`; no coding phases remain. `SV` marked active by the orchestrator. Pairs `plan-b-B3+plan-e-coding-done` and `plan-b-coding-done+plan-c-C2` resolved/closed with shared designs in `PLANS/shared/`. Advancer outside-scope notes for survey: `js/world.js:111` `collideBodies` uses `body.radius` (no-op for polygons), clamps sleeping bodies, duplicates body-step handling; `js/cloth.js:33,39` stale doc comments; `js/render.js:13` constraint stroke color equals default material color on plan-b branch. `docs/pass` file `docs-pass.md` currently says None. Branch base `76186fe`.

## Learned rules

- The B2 phase file was revised after the implementer started; always have the implementer re-read the current phase file when a revision lands mid-session.
- Shared step-core files `js/world.js` and `js/vec2.js` stay unchanged by plan-b outside the shared design.
- On a COORDINATOR HOLD refusal of a held phase start: start nothing else, report in one line, end the turn, and wait for the coordinator or partner message.
- As channel leader: agree the shared design with the partner via `channel_send`, write `PLANS/shared/<pair>.md`, spawn one advancer for the resolution phase files, accept them, then `channel_close` naming the partner's resolution phase file.
- A resolution phase (`<id>r`) replaces the held phase's scope; after it lands, mark the superseded row `not applicable` (delivered by `<id>r`), as plan-a did with A2r/A2.
- On implementer BLOCKED with a proven spec conflict, re-detail the same active phase with a fresh advancer rather than weakening the check or letting the implementer reinterpret the contract.
- Resume an interrupted/unfinished implementer session on its phase after a re-detail once the coordination hold clears.
- Closing survey: one read-only ops-scout per area in parallel, then one cross-check ops-scout on all findings, then the orchestrator writes the dated survey note.
