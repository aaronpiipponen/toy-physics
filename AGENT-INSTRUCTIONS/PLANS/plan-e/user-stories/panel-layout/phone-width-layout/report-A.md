# Report A: panel-layout/phone-width-layout

## Ambiguity / environment limitation
The story's checks are specified at 390 by 844, but the visual browser for this run was fixed at a 1280x720 viewport and exposes no viewport resize or device-emulation control (tried browser zoom keys Control+Minus / Control+0, F12 and Control+Shift+M; the viewport stayed 1280x720). The phone-width layout therefore could not be observed directly. Everything below marked "at 1280x720" was observed; the 390-wide reading is inferred only from the served product CSS and is labelled as such.

## Steps and results
- Step: Open http://127.0.0.1:8912/ at the story's 390 by 844 phone window
  Result: fail (blocked, not a product result)
  Actual: The page rendered at 1280x720 (reported as "viewport 1280x720") with no way to set a 390x844 window, so no phone-width screenshot or measurement could be taken.
- Step: Check that the page fits without sideways scrolling, no controls overlap, the canvas is the largest area, and labels/counters stay legible and unclipped (at the available 1280x720 viewport)
  Result: pass
  Actual: Document scroll is 0 of 720 (no vertical or horizontal overflow). The HUD row is about 53 px tall; Drag/Pause/Reset buttons sit at y=10 on one row and do not overlap the counter readout or the canvas. The canvas fills the remaining ~1280x667 and is the largest visible area. Counters ("tick N bodies 3 particles 60 constraints 104") and the three button labels are fully visible and unclipped.
- Step: Check the same fit at 390 px width from the product's stylesheet (inference only, since 390x844 could not be rendered)
  Result: fail (could not be verified in the browser)
  Actual: style.css has `body { display:flex; flex-direction:column }`, `.hud { display:flex; flex-wrap:wrap; gap:8px 16px; padding:10px 14px }`, `.readout,.panel-group{display:contents}`, `.stage{flex:1;min-height:0}`, `#scene{display:block;width:100%;height:100%}`. There are no fixed widths, no media queries and nothing that forces a minimum width, so the HUD should wrap onto extra rows and the canvas should shrink vertically without sideways scrolling. This is inferred from CSS, not observed at 390 px.
- Step: Tap the on-screen controls
  Result: pass
  Actual: Tapping Pause stopped the simulation (tick held at 498) and relabelled the button to Play; tapping Play resumed (button relabelled Pause); tapping Reset set tick back to 0 and restored the bodies to their starting positions; tapping Drag completed without error (per js/app.js it sets aria-pressed="true").
- Step: Check the story's premise that a narrow side panel holds the controls at phone size
  Result: fail
  Actual: No side panel exists in the rendered page or in style.css; the counters and Drag/Pause/Reset buttons are one wrapping top HUD strip, with no media query or narrow-screen branch. The served README's panel groups (tools, toggles, scenarios, camera) are not present in the page.

## Bugs
### HUD controls shift while the simulation runs and when Pause toggles
- Steps: Load the page and watch the Drag/Pause/Reset buttons as the tick counter grows; tap Pause; tap Reset.
- Expected: Controls keep a stable position and size so they do not move under the user's pointer or finger.
- Actual: The flex row sizes from content, so buttons move horizontally as text widths change. At tick 520 Drag sat at x=466; once tick reached 4 digits Drag moved to x=475; after Reset to tick 0 Drag was at x=448. Tapping Pause relabels to "Play", which shrinks that button from 78 px to 69 px wide and moves Reset 10 px left (x=645 to x=635). At a narrow width this also changes where the row wraps.

### No side-panel / phone layout exists
- Steps: Open the page and inspect the layout and served style.css.
- Expected: Story premise: at a phone-sized window the side panel is narrow and touch replaces the mouse.
- Actual: There is only a top HUD row with a flex-wrap; no side panel, no narrow-screen media query, and no phone-specific structure.

### Canvas drag has no touch-action handling
- Steps: Inspect the canvas interaction setup (js/interaction.js uses pointerdown/pointermove/pointerup on #scene; style.css has no touch-action rule).
- Expected: At phone width, dragging a body on the canvas with touch should grab and move it instead of panning/scrolling the page.
- Actual: Pointer events are used, which can come from touch, but without `touch-action: none` on the canvas a touch drag can be taken over by browser scrolling/panning. Touch gestures could not be exercised with the available browser tools, so this is from the product code and stylesheet rather than a touch test.

## Improvements
- Give the HUD controls fixed widths (or separate the counters and the button row) so changing tick digit counts and the Pause/Play label do not reflow and shift the controls under the user.
- Make the phone controls at least about 44 px tall for touch; the buttons are currently 33 px tall (6 px vertical padding plus text).
- Provide the actual narrow/phone layout the story describes (narrow side panel or stacked controls) and set `touch-action: none` on the canvas so touch dragging is not preempted by scrolling.

## What works well
- Pause/Play, Reset and Drag respond immediately to taps, and the simulation pauses, resumes and resets cleanly.
- At 1280x720 the HUD and canvas do not overlap, nothing overflows horizontally, labels and counters are fully legible, and the canvas is clearly the largest area.
- Canvas grabbing uses pointer events rather than mouse-only events, which is the right foundation for touch.

## Note on verification
Because the 390x844 viewport could not be set, the headline phone-width checks (sideways scrolling, overlap, canvas share, label clipping and tap targets at 390 px) remain unverified by observation and need a rerun on a tester browser that supports a 390x844 viewport.
