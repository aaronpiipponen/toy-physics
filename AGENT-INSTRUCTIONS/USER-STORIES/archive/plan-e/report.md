# User test: plan-e

## Coverage
| Story | A | B |
|---|---|---|
| control-panel/panel-groups-at-desktop-width | pass | pass |
| control-panel/panel-holds-at-phone-width | fail | fail |
| control-states/controls-show-visible-focus | pass | pass |
| control-states/pause-shows-its-pressed-state | pass | pass |
| finished-presentation/finished-look-at-desktop-width | fail | fail |
| finished-presentation/finished-look-at-phone-width | fail | fail |
| live-counters/read-counters-clearly | fail | fail |
| live-counters/read-the-live-counters | pass | pass |

## Problems
### P1 Tester browser has no viewport-resize control, blocking phone-width and 960x540 checks
- Story: control-panel/panel-holds-at-phone-width (B)
- Steps: Open the playground in the tester visual browser and try to set a phone viewport (390x844) or the requested 960x540 desktop viewport; keyboard zoom/device shortcuts were tried too.
- Expected: The tester session can set the browser viewport to the size a story names so desktop and phone steps can be exercised.
- Actual: No resize or device-emulation tool is available and the viewport stayed fixed at 1280x720, so phone-width (and 960x540) steps could not be exercised and their results were unverified across the affected stories.
- Kind: non-interactive
- Status: candidate

### P2 Phone-width scene is cropped and collapses against the right edge
- Story: finished-presentation/finished-look-at-phone-width (A)
- Steps: Load the page at a 390 px phone width (served layout rules give the panel 32vw and the canvas about 265 px wide) and inspect the opening scene.
- Expected: The whole opening scene fits the phone stage and stays readable, with all bodies inside the resized world.
- Actual: The opening scene uses fixed desktop coordinates (cloth spans x=120 to x=400, circles start at x=200, 320 and 420), so only the left part of the cloth is visible and two circles start off-canvas; collision clamping piles the non-pinned cloth and outer circles along the right edge at x≈265, making the scene look broken.
- Kind: ui-interactive
- Status: candidate

### P3 Empty "Tools" and "Camera" groups leave a large blank panel area
- Story: finished-presentation/finished-look-at-desktop-width (A)
- Steps: Open the page at a desktop viewport and read the left panel sections top to bottom.
- Expected: Every named group in the panel holds visible content (or is omitted); empty headings make the panel read as unfinished.
- Actual: "Tools" has no controls before the next heading, and "Camera" has nothing below it, leaving a large empty area at the bottom of the panel; only "Toggles" (Pause) and "Scenarios" (Reset) contain buttons.
- Kind: ui-interactive
- Status: candidate

### P4 Bodies are clipped at the bottom edge and the floor line is not visible at rest
- Story: finished-presentation/finished-look-at-desktop-width (A)
- Steps: Reload the page, let the simulation run until the three bodies settle at the bottom, and inspect the bottom of the canvas at 1280x720.
- Expected: The settled bodies are fully visible inside the scene with a clear floor/boundary line, so the resting composition reads cleanly.
- Actual: The large pale circles rest at the bottom edge of the 720px viewport with their lower arcs cut off (no scrolling available to see them), and no floor or boundary line is visibly drawn; the bottom strip stays uniformly dark.
- Kind: ui-interactive
- Status: candidate
