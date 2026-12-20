# Report B: panel-layout/finished-presentation

## Steps and results
- Step: Open the playground in a browser window sized to 960 by 540 and let the opening scene run for a few seconds.
  Result: fail
  Actual: The provided browser tooling opens at a fixed 1280x720 viewport and exposes no way to resize to 960x540 (no viewport/resize tool, and no CLI command was listed in the prompt), so the story's exact size could not be set; inspected at 1280x720. The page has no panel at all: it is a full-viewport canvas with a single monospace HUD line ("tick 506 bodies 3 particles 60 constraints 104") at the top-left and three buttons ("Drag", "Pause", "Reset") placed inline right after the counters at x=466, y=10. There is no title, caption, toggle, tool group, scenario group or camera group. The palette is consistent (dark navy background, white text) and the canvas fills the viewport flush with no scrollbar (document height 720 = viewport 720), but the expected paneled, hierarchical layout does not exist.

- Step: Inspect the scene on the canvas (background vs bodies/particles/cloth, distinct colours, moving vs resting at a glance, misplacement/clipping/wash-out).
  Result: fail
  Actual: Colours are clearly distinct: dark navy background, blue/cyan cloth edges, teal/green cloth particles with an orange pinned top row, and white bodies. Nothing looks washed out. However nothing distinguishes moving from resting: by the time any screenshot is captured (tick ~500+) the cloth and the three bodies are completely static, and there are no motion cues, so "what is moving and what is resting" cannot be told at a glance. The bodies sit at the very bottom of the canvas; the middle body (around x=319, y=708) touches the canvas bottom edge.

- Step: Move the pointer over each control, then press and release one.
  Result: fail
  Actual: No hover-only tool exists; controls were clicked and the page state/screenshot read afterward. Clicking Pause immediately changed its label to "Play" (immediate response) and Reset restored counters, but no accent-coloured pressed state was visible. Button surfaces appeared uniformly dark before and after interaction, with no visible lightening/border change on the hovered control (Reset, with the pointer resting on it after click, rendered the same as the others). This observation is limited because the screenshot tool draws pink annotation boxes over every interactive element, covering the actual border/fill edge. Clicking Drag produced no observable change in controls or canvas. Pressing Pause also changed the control's size: "Pause" is 78px wide, "Play" is 69px wide, and its neighbour Reset shifted left from x=654 to x=644.

- Step: Look for remaining presentation defects in the panel (alignment, group spacing, overlap/clip, not browser-default controls on a blank page).
  Result: fail
  Actual: There is no panel or grouping; the counters and controls share one line at the top-left, and the control row is not position-stable: at tick 506 Drag starts at x=466, at tick 1572 (4-digit tick) Drag starts at x=475, so every control jumps 9px right when the tick counter gains a digit (and back on Reset). The Pause/Play label change also reflows its neighbours. No text overlaps or clips, but the rest of the page is a large blank canvas and the controls read as bare buttons dropped onto the corner of a page rather than a composed panel with title, captions and even group spacing.

- Step: Resize the browser to 390 by 844 and repeat the inspection.
  Result: fail
  Actual: Not possible with the supplied browser tools: the viewport stayed fixed at 1280x720 and no resize or CLI command was provided. Phone-width layout could not be verified.

## Bugs
### Controls jump horizontally as counter and button text change
- Steps: Open http://127.0.0.1:8912/ at 1280x720 and watch the top row until the tick counter reaches 4 digits (or click Pause at a 4-digit tick).
- Expected: Controls keep their size and position while counters update and while Pause toggles to Play.
- Actual: Drag moves from x=466 at tick 506 to x=475 at tick 1572 (whole row shifts 9px), and Reset moves back on Reset. Pause is 78px wide while Play is 69px wide; clicking Pause shifted Reset from x=654 to x=644. The buttons reflow because the HUD text and controls share one inline line.

### Expected panel and control groups are missing
- Steps: Open http://127.0.0.1:8912/ and look over the whole page.
- Expected: A coherent panel with title, captions, type hierarchy and grouped controls (tools, toggles, scenarios, camera panel holding Pause and Reset), sitting beside a flush canvas.
- Actual: Only the canvas, one raw monospace counter line, and three inline buttons (Drag, Pause, Reset) are present. There are no groups, captions, title or panel surface.

### No visible hover or accent-pressed feedback
- Steps: Click each of Drag, Pause and Reset, then read the page state and screenshot.
- Expected: Hover lightens the control surface and border; pressing gives an immediate accent-coloured response; every control gives the same feedback.
- Actual: No visible change in control surface/border or accent colour was observed after clicking any control; clicking Drag produced no observable effect at all. (Precise border/fill inspection was limited because the screenshot tool overlays pink annotation boxes on all interactive elements.)

### Moving versus resting is not distinguishable in the scene
- Steps: Observe the canvas across several seconds.
- Expected: Moving and resting items can be told apart at a glance.
- Actual: The cloth, particles and bodies all appear settled and static (same positions at tick 506, 1572 and 3438) with no motion cues; the middle body touches the bottom canvas edge.

## Improvements
- Give the control buttons fixed widths or a fixed grid/flex allocation so label and counter changes never shift neighbouring controls, and separate the counter readout from the control row.
- Build the panel surface with title, captions and grouped controls described in the requirements, with explicit hover/active styling.
- Keep bodies clear of the canvas bottom edge or add a visible floor boundary.

## What works well
- At 1280x720 the canvas fills the viewport flush with no scrollbars or stray borders.
- The palette is cohesive and distinct: dark navy background, cyan cloth, green cloth particles, orange pinned row, white bodies.
- Pause/Play toggling responds immediately, and Reset restores the counters and reset layout.
