# User test: plan-e

## Coverage
| Story | A | B |
|---|---|---|
| controls/pause-and-resume-with-visible-state | pass | pass |
| layout/panel-holds-at-phone-width | fail | fail |
| live-counters/check-the-live-readout | pass | pass |
| presentation/finished-presentation-at-both-widths | fail | fail |

## Problems
### P1 Phone-width layout cannot be exercised in the test browser
- Story: layout/panel-holds-at-phone-width (A and B)
- Steps: Open the playground and try to set a phone-sized viewport (about 390x844), then judge the panel grouping/readability, scene dominance, overflow/collision/squeeze, label legibility, tap targets and Pause behaviour at that width, and drag between phone and desktop widths.
- Expected: The tester can view the page at phone width so the panel staying grouped and readable, the scene remaining the main area, and nothing overflowing, colliding or being squeezed out can be judged at that width.
- Actual: The visual browser stayed fixed at 1280x720 on every snapshot with no viewport-resize tool, so phone-width behaviour was unverified in both variants. At the available desktop width the panel and controls worked, but that says nothing about phone width.
- Kind: non-interactive
- Status: candidate

### P2 Phone-width presentation cannot be verified in the test browser
- Story: presentation/finished-presentation-at-both-widths (A and B)
- Steps: Open the playground and attempt to view it at phone size (about 390x844, and in B also 960x540), then judge the whole-page arrangement, legibility and controls at those widths and compare the two widths.
- Expected: The tester can resize the window to the stated sizes and judge whether the same finished, coherent presentation appears at both widths with nothing broken or clipped.
- Actual: The visual browser stayed fixed at 1280x720 with no resize tool in both variants, so neither 960x540 nor 390x844 was rendered. Desktop presentation at 1280x720 showed no defect, but the phone-width half of the comparison is unverified.
- Kind: non-interactive
- Status: candidate
