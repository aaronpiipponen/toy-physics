# B: Scenarios controls at phone width

1. Open the playground at the address given for this run in a phone-size viewport about 390 by 844 pixels, using touch input if the browser offers it. Look over the page from top to bottom.
   Expected: the page fits the viewport width with no horizontal scrollbar. The Scenarios controls wrap into tidy lines without overlapping or being clipped at the edges. Every label and control is fully readable: Preset, Reset, Replay, Slot name, Save, Saved slots, Load, Export and Import. No label wraps awkwardly or clips. Each control is comfortably tappable, at least about 40 pixels tall, with clear space between neighbouring controls.

2. Look at the Readout counters at the top of the page.
   Expected: tick, bodies, particles and constraints and their values stay readable at phone width, each on one line without clipping or wrapping.

3. Tap the Preset selector and choose Ball rain.
   Expected: the selector responds and the scene changes to falling circles. The Readout shows 24 bodies, 0 particles and 0 constraints, and the tick drops near zero and climbs.

4. Tap Reset.
   Expected: the scene restarts Ball rain near tick zero and keeps running, giving clear visible feedback that the tap worked.

5. Look at the whole page again.
   Expected: the canvas remains visible and the largest area of the page, the Scenarios controls do not cover the canvas, and no control or label sits on top of another or spills outside the viewport.