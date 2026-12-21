# Report B: control-panel/panel-groups-at-desktop-width

Note on environment: this tester browser's viewport is fixed at 1280x720 and no tool in this session can resize it to 960x540. I ran the story at the available desktop viewport (1280 wide) and recorded the measurements below; the quarter-width check at 960 is noted as unverified.

## Steps and results
- Step: Open http://127.0.0.1:8911/ in the visual browser at desktop width and inspect the screenshot and page text.
  Result: pass (at 1280x720 viewport; 960x540 could not be set)
  Actual: The page is a two-column layout. The control panel occupies x 0..300 down the left side with a slightly darker background and a visible border line at x=300; the canvas scene fills the right side from x=301 to 1280. The page does not scroll (scroll 0 of 720).

- Step: Compare panel and canvas sizes and check for overlap.
  Result: pass (at 1280x720)
  Actual: Panel is ~300x720 (216,000 px^2, 23.4% of the 1280 width); canvas is ~979x720 (704,880 px^2, 76.6% of the width). The canvas is clearly the largest area, the panel is under one quarter of the browser width at this viewport, and the two regions meet at the border with no overlap.

- Step: Read the panel top to bottom and check sections and control placement.
  Result: pass
  Actual: Visible text in order: Readout (tick, step ms, fps, bodies, particles, constraints), Tools, Toggles, Pause, Scenarios, Reset, Camera. Horizontal divider rules separate Readout/Tools, Tools/Toggles, Toggles/Scenarios and Scenarios/Camera, with visible vertical spacing. Pause is inside Toggles and Reset is inside Scenarios. Headings are legible.

- Step: Check reading order and alignment inside the panel.
  Result: pass
  Actual: All five headings start at the same left edge (x=8). Readout is a tidy block: labels left-aligned at x=8, values right-aligned near x=294, all on evenly spaced rows. Pause and Reset both start at x=8 and are the same width (290px), aligning evenly with each other. No heading, label, counter or button overlaps another, and nothing runs past the panel edge at x=300.

- Step: Check control sizes and spacing.
  Result: pass
  Actual: Pause is 290x40 at (8,247); Reset is 290x40 at (8,333). Both are exactly 40px tall (meeting the "at least 40px" bar). The vertical gap between Pause's bottom (287) and Reset's top (333) is 46px, well over 8px; sections are separated by dividers and ~30px of vertical space, also over 8px. Both labels are centered and readable at a glance.

## Ambiguities
- The story's step 1 specifies an about-960x540 viewport, but the tester browser session has a fixed 1280x720 viewport and no resize tool was available. The story's quarter-width expectation is satisfied at 1280 (panel is 23.4% wide), but I could not verify the 960x540 case. By arithmetic, the fixed 300px panel would be about 31% of a 960px viewport, above the stated one-quarter limit, so this remains an open check rather than an observed failure.

## Improvements
- The panel column is a fixed 300px wide; making it a percentage or capped-width column would keep it within one quarter of the browser width at narrower desktop sizes such as 960px.
- Minor alignment polish: the Pause/Reset buttons' right inset from the panel border is about 2px while the left inset is 8px, and the readout values end about 4px left of the buttons' right edge; matching these insets would make the right edge of the panel content line up exactly.

## What works well
- Five clearly labelled sections appear in the required order, each separated by a visible divider and spacing.
- Pause sits in Toggles and Reset in Scenarios, both 40px tall, full panel inner width, with generous spacing between them.
- The Readout counters form a tidy, evenly spaced two-column block with labels left and values right.
- The panel reads as a distinct dark bordered region beside a clearly larger canvas with no overlap.
