# Performance and Polish Plan

> **Status:** scoped forward plan on branch `plan-e`.
> **Scope:** performance counters and fixed-tick timing, accessibility, interface presentation and polish, and the README (`docs/requirements.md` items 37, 59, 60, 62 to 66, 69 and 71, plus the visible presentation clauses of items 35 and 38). The requirements file runs items 1 to 71, and item 71 is the last item. This plan owns how the UI looks and communicates: panel grouping and layout, visible control state, and item 71 polish, applied to the starting panel groups that every part of the playground fills.
> **Out of scope:** cloth physics (the cloth plan); rigid collision and its scaling, item 58 (the rigid-body plan); drag tools, camera and keyboard equivalents for the pointer tools, item 61 (the interaction plan); scenarios and replay (the scenarios plan); the docs pages of item 67, which each of those plans writes for its own area.
> **Verified after the final merge, outside the plans:** item 57 and the browser frame rate of item 27 (an interactive frame rate at the `Stress` preset in a desktop browser), item 68 (`docs/requirements.md` matches the finished playground) and item 70 (the final browser check of the finished playground at desktop and phone width). No phase of this plan claims them, because no single branch holds the finished playground.
> **Target:** a static playground whose timing is frame-rate independent and which holds its layout and access at phone width.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| E1 | Performance counts | done | standard | - | `phases/done/E1-performance-counts-and-the-stress-preset.md` | the HUD reports step time and frame rate, and fixed ticks follow elapsed time under a named catch-up cap | gates green, browser load reports frame rate beside the step counter |
| E2 | Responsive layout and accessibility | done | standard | E1 | `phases/done/E2-responsive-layout-and-accessibility.md` | the page holds at phone width, every control has an accessible name and a visible focus, and reduced motion starts paused | gates green |
| E4 | Grouped panel and visible control states | done | standard | E2 | `phases/done/E4-grouped-panel-and-visible-control-states.md` | the panel is one labelled region, grouped into labelled sections, with the selected tool and each toggle state visible on the control | gates green |
| E5 | Finished presentation at desktop and phone width | done | standard | E4 | `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` | the interface reads as finished at desktop and phone width, with screenshots at both widths | gates green |
| E3 | Documentation and release polish | done | standard | E5 | `phases/done/E3-documentation-and-release-polish.md` | the README presents the playground and the page loads with zero console errors at both widths | gates green |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | done | - | SV | - | the browser stories pass: counters move, the frame rate shows, Pause shows its pressed state, the panel holds at phone width, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| E6 | User-test remediation | done | standard | UT | `phases/done/E6-user-test-remediation.md` | the user-test report problems are resolved: phone-width scene fits the stage and stays readable, empty panel groups do not leave unfinished headings, settled bodies and the floor line are fully visible, and the tester viewport gap is recorded | gates green, desktop and phone screenshots and measurements recorded |
| REL | Release | ready | - | UT, E6 | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- This plan edits `index.html`, `style.css`, `README.md`, `js/app.js` and `js/main.js` and creates `js/clock.js`.
- E6 (user-test remediation, `phases/E6-user-test-remediation.md`) may also edit `js/world.js` and `js/render.js` to resolve the user-test report problems in the opening scene placement, settled bodies, floor line and panel content, while preserving the fixed-tick determinism and the seeded opening world.
- This plan carries no engineered conflict. Its edits to `index.html`, `js/app.js` and `js/main.js` overlap parallel edits by the interaction and scenarios plans to the same files, and the E6 edits to `js/world.js` and `js/render.js` are ordinary parallel work resolved at merge.
- Presentation rules apply by selector, never by naming another part's control: groups by `section.panel-group`, state by `[aria-pressed="true"]`, controls by element (`button`, `select`, `input`), so controls added anywhere take the same look.
- No timing assertion in any check.

**Seams the starting tree provides.** This plan owns the presentation side:
- The starting panel in `index.html`: `section.readout` holds the counters, and four `section.panel-group` elements carry `data-group` `tools`, `toggles`, `scenarios` and `camera` and an `aria-label`. This plan styles the groups and the readout and adds a visible label to each group.
- `aria-pressed` marks a selected tool or an on toggle; the starting Pause button carries it. This plan makes the pressed state visible.
- `FIXED_DT` and `stepWorld(world)` in `js/world.js`: the frame loop's clock calls `stepWorld` once per fixed tick.
- `hooks.onTogglePause(paused)` and the Pause button: reduced motion starts the page paused through the same state.

## Starting state

`js/main.js` owns the frame loop: it caps elapsed time at 0.25 seconds per frame, runs at most 5 `stepWorld` calls per frame from an accumulator, drops the leftover when capped, then draws and calls the counter `update(world)`. `js/app.js` holds `mountApp(document, hooks)` and sets `aria-pressed` on Pause. `index.html` holds `section.readout` with the tick, bodies, particles and constraints counters and the four empty or near-empty panel groups, which `style.css` lays out as one row through `display: contents`. `style.css` already gives `button:focus-visible` an outline. No step timing or frame-rate state exists.

## Scoped phases

### E1 - Performance counts

Done. Frozen contract: `phases/done/E1-performance-counts-and-the-stress-preset.md`.

### E2 - Responsive layout and accessibility

An accessible name and a visible focus indicator on every control, with a check that every `button`, `select` and `input` in `index.html` has text or an `aria-label`; `prefers-reduced-motion` starting the page paused on the built preset; and the page-level phone-width clauses of item 64: no horizontal scroll and no overlapping controls outside the grouped panel (items 62 to 64).

### E4 - Grouped panel and visible control states

The control panel is a distinct region from the canvas, its starting groups shown as labelled sections (tools, toggles, scenarios, camera) with visible separation between groups. The canvas is the largest visible area at desktop and phone width. Controls are at least 40 px tall with at least 8 px gaps between them. The panel covers no more than one quarter of the viewport width on desktop and one third on phone width. No label or counter clips or wraps at phone width.

A control with `aria-pressed="true"` is visibly indicated on the control itself. Counter and label text is at least 12 px, and the counters sit in the one fixed readout region. E4 owns the panel clauses of item 64 and item 65, and the visible presentation clauses of items 35 and 38. E2 keeps the page-level phone-width layout clauses of item 64. E2 and E4 each name their half of item 64, and the survey maps item 64 to both phases.

### E5 - Finished presentation at desktop and phone width

A finished-presentation pass over the whole interface at 960 by 540 and at 390 by 844: coherent spacing and color, a scene that reads clearly at a glance, controls that visibly respond, and every remaining visible presentation defect fixed (item 71). E5 adds no feature and changes no behavior. It ends with screenshots at both widths; the user-test story suite is written when the `UT` row is reached.

### E3 - Documentation and release polish

`README.md` presenting the product and how to run the playground and its checks, linking the docs pages under `docs/` (item 66), and a clean load with zero console errors at desktop and phone width (item 69).

### E6 - User-test remediation

The user-test report lists four problems, all treated as real and non-interactive:

- P1: the tester browser has no viewport-resize control, blocking phone-width and 960x540 checks. The remediation resolves what product code can and records the tester-tooling gap for the harness owners; the user test is closed and is not retried.
- P2: at phone width the opening scene is cropped and piles against the right edge because the opening scene uses fixed desktop coordinates while the canvas is about 265 px wide. The opening scene fits the stage at phone width and stays readable, with bodies inside the resized world (requirement 40 and item 71).
- P3: empty Tools and Camera groups leave empty headings and a large blank panel area, making the panel read as unfinished. A named group with no controls is omitted or otherwise does not leave an unfinished empty section, while groups that get controls keep their existing styling (item 71).
- P4: settled bodies are clipped at the bottom edge and the floor line is not visible at rest. Settled bodies and the floor boundary line read cleanly at desktop and phone width (item 71).

The remediation keeps deterministic seeded replay, fixed ticks, the panel and accessibility contracts, and the existing checks. E6 ends with measured browser checks and screenshots at 960x540 and 390x844.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the counters, the clock, the stylesheet, the panel, the accessibility path and the docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser checks at desktop width and at phone width and the user's acceptance of them. `SV` checks every scoped item of this plan's scope against a phase row in this plan and against `docs/requirements.md`. An item with no phase or no requirement line fails the survey. Item 64 maps to E2 and E4. Items 27, 57, 68 and 70 are not in this plan's scope: they are checked after the final merge, outside the plans, and the survey does not map them to a phase. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: finished presentation at desktop and phone widths — panel grouping, visible control states, counter readability, and overall polish (item 71).

## Carry-overs

None.
