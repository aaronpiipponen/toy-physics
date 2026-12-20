# User test: plan-e

## Coverage
| Story | A | B |
|---|---|---|
| controls/pause-and-resume | pass | pass |
| controls/tab-through-controls | pass | pass |
| layout/check-phone-layout | fail | fail |
| layout/judge-desktop-presentation | fail | fail |
| readout/read-frame-rate-and-step-time | pass | pass |
| readout/watch-counters-move | pass | pass |

## Problems
### P1 Tester browser is fixed at 1280x720; layout stories could not run at their story viewport sizes
- Story: layout/check-phone-layout (A, B); layout/judge-desktop-presentation (A, B)
- Steps: Open http://127.0.0.1:8912/ in the tester browser, check the reported viewport, and look for a resize or device-emulation control in the available tools.
- Expected: A phone-sized viewport of about 390x844 for check-phone-layout, and a desktop window of about 960x540 for judge-desktop-presentation, so each layout can be inspected at the size the story specifies.
- Actual: Every page reports viewport 1280x720 and no tool can resize the viewport or emulate a phone. The phone-width layout checks failed or were blocked; the 960x540 desktop assessment was made at 1280x720 and left unverified. Reported as a tester-harness/configuration gap rather than an observed product defect.
- Kind: non-interactive
- Status: candidate

### P2 Rigid bodies are clipped by the bottom edge of the scene and no floor is visible
- Story: layout/judge-desktop-presentation (A, B)
- Steps: Open http://127.0.0.1:8912/ at the available 1280x720 desktop viewport and look at the bottom of the canvas scene.
- Expected: The whole scene (cloth and all rigid bodies) fits inside the visible canvas with nothing cut off, and the floor is distinct from the background.
- Actual: The three white rigid bodies at the bottom are partially cut off by the bottom edge of the viewport; the document does not scroll, so their lower portions are never visible. No floor line is visible anywhere in the viewport.
- Kind: ui-interactive
- Status: candidate

### P3 Tools, Scenarios and Camera sections look empty or unfinished
- Story: layout/judge-desktop-presentation (A, B)
- Steps: Open http://127.0.0.1:8912/ and read the control panel from top to bottom.
- Expected: Every displayed section presents controls/content or is not shown, with no empty-looking sections.
- Actual: The "Camera" heading has nothing beneath it, the "Tools" heading has no controls beneath it, and "Scenarios" contains only the Reset button, leaving the panel looking unfinished.
- Kind: ui-interactive
- Status: candidate

### P4 Cloth particles and constraint lines share the same color
- Story: layout/judge-desktop-presentation (B)
- Steps: Look at the cloth patch in the canvas.
- Expected: Bodies, particles and constraints each have a distinct color, easy to tell apart from the background and from one another.
- Actual: The cloth's particle nodes and its constraint lines are both the same lavender color, so particles and constraints cannot be distinguished from one another by color.
- Kind: ui-interactive
- Status: candidate
