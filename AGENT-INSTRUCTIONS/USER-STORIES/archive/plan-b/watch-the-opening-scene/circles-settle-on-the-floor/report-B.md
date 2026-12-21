# Report B: watch-the-opening-scene/circles-settle-on-the-floor

## Steps and results
- Step: Look at the page at http://127.0.0.1:8912/ (1280x720 viewport).
  Result: pass
  Actual: Header strip shows `tick 459 bodies 3 particles 60 constraints 104` with Pause and Reset buttons. A dark canvas fills the rest of the window with a thin horizontal floor line near the bottom edge. The cloth patch hangs in the upper left (violet dots joined by pale lines, top row held). Three solid pale circles of clearly different sizes rest on the floor line at the left, all fully inside the canvas and clearly visible against the dark background.

- Step: Click Reset once and watch the canvas.
  Result: pass
  Actual: Reset rebuilds the opening scene (tick resets to 0). In the reset starting frame the medium circle sits on the left over the upper part of the cloth, the small circle is higher up and to its right, and the largest circle is lower and further right, past the cloth's right edge. After the scene runs, the circles end up resting on the floor line without travelling upward, sideways or out of the canvas. Mid-fall frames could not be captured directly because of tool round-trip latency, but the starting positions (tick 0) and the resulting floor positions are consistent with downward falling.

- Step: Wait about two seconds, then look at the canvas again.
  Result: pass
  Actual: All three circles rest on the floor line near the bottom of the canvas on the left side. Each circle's bottom edge meets the floor line. Left to right they are the medium circle, the small circle and the largest circle, matching their starting order. They do not touch or overlap each other, and none is below the floor line or past a side edge.

- Step: Leave the page untouched for several seconds, then look at the canvas again.
  Result: pass
  Actual: Over more than 25 seconds of untouched running (tick advanced from 540 to 2084, ~1544 ticks), the three circles stayed in exactly the same resting spots — no jitter, rolling, or sinking through the floor. The tick readout keeps advancing, so the scene is still running rather than frozen.

## What works well
- Reset deterministically rebuilds the cloth and returns all three circles to their high starting positions, and the final resting arrangement preserves the medium/small/largest left-to-right order with bottom edges aligned on the floor line.
- The resting circles are completely stable over long untouched runs while the tick counter keeps advancing.
- The HUD readout and Pause/Reset controls are clearly visible in the header strip and work as expected.
