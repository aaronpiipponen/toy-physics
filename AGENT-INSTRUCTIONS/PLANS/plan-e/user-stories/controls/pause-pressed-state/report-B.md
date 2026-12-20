# Report B: controls/pause-pressed-state

## Steps and results

- Step 1: Open the playground in the browser, no reduced-motion override.
  Result: pass (with the note below)
  Actual: Page loaded at `http://127.0.0.1:8912/`. The tick counter advanced while playing (tick 616 then tick 858). The Pause button read "Pause" and had the ordinary dark control surface, matching Drag and Reset. The canvas artwork looked identical across the two sampled frames (cloth and three circles already in the same settled positions), so scene motion itself was not distinguishable in the samples; the advancing tick counter was the visible sign that the simulation was running. The available browser viewport was 1280x720, not 960x540; no tool was available to resize the window.

- Step 2: Click the Pause button once.
  Result: fail
  Actual: The tick counter stopped advancing (tick stayed at 1732 across two screenshots), and the button label changed to "Play". However, the button did not show a pressed accent appearance: its fill stayed the same dark colour as Drag and Reset, its border stayed the same grey, and its text stayed light grey instead of dark. It looked like an ordinary unpressed control.

- Step 3: Hold the pointer over the pressed button without clicking.
  Result: fail
  Actual: The pointer was over the Play button after the click. The button kept the same ordinary dark fill and grey text/border; it showed no pressed accent appearance. Its size and position stayed fixed (69x33). Clicking elsewhere (Drag) to move the pointer away also showed no pressed accent, confirming the pressed styling is absent whether hovered or not.

- Step 4: Click the button again.
  Result: pass
  Actual: The button label returned to "Pause", the tick counter resumed advancing (1732 -> 2208), and the button had the ordinary control surface and ordinary behaviour.

- Step 5: Pause once more and press Tab to reach the button; then click to resume and move focus away.
  Result: fail
  Actual: Clicking Pause to pause left keyboard focus on that button, so one press of Tab moved focus to Reset, not to the paused button. Using Shift+Tab then Tab moved keyboard focus onto the paused Play button. A clear solid (light) focus outline appeared around the Play button, but the pressed accent state was still absent: the fill and text remained the ordinary unpressed dark surface. Clicking Play once more resumed the simulation (tick 496 -> 1034); the focus outline stayed on the button while it retained focus and cleared once Tab moved focus to Reset.

## Bugs

### Paused button has no pressed accent state

- Steps: Open the playground and click Pause once. The button reads "Play". Optionally move the pointer off it or focus it with Shift+Tab/Tab.
- Expected: The control shows a pressed state: accent-coloured fill and border with dark text, clearly different from unpressed Reset, and keeps that appearance while hovered or focused.
- Actual: The button always renders with the ordinary dark fill, grey border and light-grey text. No accent fill, accent border or dark text appears in the paused state, whether hovered, unfocused or keyboard-focused.

## Improvements

- The controls shift horizontally when the tick counter gains or loses a digit (about 9px between 3-digit and 4-digit ticks) and when the Pause label swaps to the narrower Play label (78px vs 69px). Giving the buttons a stable width and reserving space for the counter would stop neighbours moving under the pointer.
- The story's Step 5 assumes Tab moves focus onto the pause button after clicking it. In this browser the click already focuses the button, so Tab moves to Reset; a Shift+Tab/Tab round trip was needed. Resizing the viewport to 960x540 was also not possible with the provided browser tools.

## What works well

- Pause and Play reliably toggle the simulation: ticks stop when paused and resume on the second click.
- The button label switches between "Pause" and "Play" correctly.
- Keyboard focus on a button shows a clear solid focus outline, and the outline clears when focus moves away.
- Unpressed controls have a consistent normal surface.
