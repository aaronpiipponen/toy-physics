# Report A: opening-scene/read-moving-counters

## Steps and results
- Step: Open the base URL and read the fixed readout region above the canvas.
  Result: pass
  Actual: Page titled "Physics playground" shows the readout `tick 460  bodies 3  particles 60  constraints 104` at the top-left, with Pause and Reset buttons beside it and the scene (cloth grid plus three circles) below.

- Step: Confirm the tick counter advances while the scene runs.
  Result: pass
  Actual: Tick read 460 at first screenshot, 848 at the next, and continued rising on every later observation. Bodies, particles and constraints stayed at 3, 60 and 104.

- Step: Confirm bodies, particles and constraints show the opening scene's counts.
  Result: pass
  Actual: Readout showed bodies 3, particles 60, constraints 104. The scene shows a 10x6 grid cloth (60 particles, 104 grid constraints) and three falling circles, matching the counts.

- Step: Click Pause and check the readout and scene freeze.
  Result: pass
  Actual: Button toggled from "Pause" to "Play". Tick settled at 912 and was still 912 on a later screenshot; the cloth grid and three circles were pixel-identical across the two screenshots.

- Step: Click Play and check the tick and motion resume.
  Result: pass
  Actual: Button toggled back to "Pause"; tick advanced from 912 to 1392 and the circles were slightly lower.

- Step: Click Reset and check the opening scene is rebuilt and counters restart.
  Result: pass
  Actual: Button label returned to "Pause" (running). Tick restarted from 0 and read 524 by the next screenshot, then continued to 2074. Circles were back at the bottom starting positions and the cloth grid was rebuilt identically to the opening scene.

- Step: Pause again after Reset and check the readout freezes.
  Result: pass
  Actual: Button toggled to "Play"; tick held at 2520 across two consecutive screenshots and the scene was unchanged.

- Step: Check the counter values are legible.
  Result: pass
  Actual: The four labelled counters are rendered in light monospace text on the dark background; labels and values are clearly readable at the default viewport (1280x720).

## Improvements
- The readout is not available as DOM text: the page text extraction reports an empty body, so the counter values cannot be selected, copied or read by assistive technology (likely drawn on the canvas). Exposing the readout as an element (or accessible text) would improve this.

## What works well
- The four labelled counters are clear, stable in name and position, and immediately visible at the top of the page.
- Pause/Play toggle label and behaviour consistently, freezing both the tick and the visible scene, and resuming cleanly.
- Reset reliably rebuilds the opening scene and restarts the tick counter, and the readout stays correct afterwards.
- Opening-scene counts (bodies 3, particles 60, constraints 104) match the visible cloth grid and three circles.
