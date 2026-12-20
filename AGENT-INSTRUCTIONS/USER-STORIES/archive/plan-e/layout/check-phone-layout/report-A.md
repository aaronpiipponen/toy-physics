# Report A: layout/check-phone-layout

## Steps and results
- Step: Open the base URL `http://127.0.0.1:8912/` in the phone-sized browser window the story describes (about 390x844).
  Result: fail
  Actual: The visual browser always reports `viewport 1280x720` (screenshot shows the wide desktop layout with a 24% panel) and no tool in this session can resize or emulate a 390x844 viewport. The page renders the desktop layout, not phone width.
- Step: Confirm the panel sits beside the canvas at phone width, with the canvas still the largest area.
  Result: unverified (blocked by viewport mismatch); source inspection: impossible to execute at 390x844.
  Actual: `style.css` served by the site keeps `body { display:flex; flex-direction:row }` and, under `@media (max-width: 600px)`, sets `.panel { flex-basis: 33%; padding: 8px 6px; }` with `.stage { flex: 1; min-width: 0 }`, so the intended phone layout is a side-by-side panel (~129px) and canvas (~261px). Not observable in this run's viewport.
- Step: Check for no horizontal scrolling at phone width.
  Result: unverified (blocked by viewport mismatch).
  Actual: At 1280x720 the document is 720 tall with no scroll (`Scroll: 0 of 720`). At a 390px viewport the CSS at `max-width: 600px` leaves the panel with about `390*0.33 - 12 (padding) - 1 (border) = 115.7px` of content width; `.counter` and `.panel-label` have `white-space: nowrap`. "constraints 104" in 15px DejaVu Sans is roughly 117px wide, so it likely exceeds the panel's inner width and would be clipped or produce a scrollbar inside the panel. Not directly observed because the viewport could not be set to 390px.
- Step: Check controls do not overlap and labels/counters stay readable without clipping or wrapping.
  Result: unverified (blocked by viewport mismatch).
  Actual: At 1280x720 controls are laid out vertically in the panel with no overlap, and Pause/Reset are 282x40. `button, select, input` use `box-sizing: border-box` and `max-width: 100%`, so they should shrink to the narrow panel; labels/counters use `white-space: nowrap` and can overflow rather than wrap (same ~116px inner-width concern as above). Phone width behavior itself could not be observed.

## Bugs
### Tester viewport is fixed at 1280x720; phone-width story cannot be exercised
- Steps: Open `http://127.0.0.1:8912/` with the visual browser.
- Expected: A phone-sized viewport of about 390x844 so the layout at `@media (max-width: 600px)` can be inspected.
- Actual: Every page reports `viewport 1280x720`; the browser tool exposes no viewport resize/emulation option, and `LOCAL/user-test.json` has no viewport setting (only `base_url`, `settle_ms`, limits and locks). This is a test-configuration gap rather than a product bug.

## Ambiguities
- The story states the browser window is phone-sized (390x844), but this run's visual browser is 1280x720. I recorded the mismatch and continued by inspecting the served `style.css` for the phone breakpoint rules alongside the desktop rendering.

## Improvements
- Configure a phone viewport (390x844) for the visual browser in the user-test harness so layout stories at narrow width can be verified for real rather than inferred from CSS.
- On narrow widths, confirm counter/label sizing in-panel, e.g. allow ellipsis/scroll-safe handling or a slightly wider panel basis than 33% so "constraints 104" (and larger future values such as 4+ digit tick/counts) does not clip against the ~116px content width.

## What works well
- At the tested desktop width the page is a clean two-column layout: the panel sits beside the canvas, the document does not scroll (0 of 720), the counters/labels are legible, and Pause/Reset sit in their panel groups without overlapping.
- The stylesheet already includes a `max-width: 600px` breakpoint that keeps the row layout with a 33% panel, and controls use `box-sizing: border-box` with `max-width: 100%`, which is the right foundation for remaining inside the narrow panel.
