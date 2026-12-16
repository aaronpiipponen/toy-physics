# Report A: controls/pause-and-resume-with-visible-state

## Steps and results
- Step: Opened http://127.0.0.1:8912/ and observed the initial state
  Result: pass
  Actual: Simulation was running on its own: tick counter was advancing (492 on first screenshot), cloth/bodies were visible in the canvas, and the Simulation button read "Pause" on a dark background.

- Step: Clicked "Pause"
  Result: pass
  Actual: Button immediately changed to "Play" with a distinct purple fill, and the tick counter froze (764 on two consecutive reads). The canvas showed no movement while the button read "Play", so the page agreed with the button.

- Step: Clicked "Play" to resume
  Result: pass
  Actual: Button changed back to "Pause" with the original dark styling, and the tick counter advanced again (1192, then 1426 on successive reads), matching the resumed/running state.

- Step: Paused again, then clicked "Reset" while paused
  Result: pass
  Actual: Reset returned tick to 0 while the button stayed on "Play" (paused), and clicking "Play" resumed cleanly from tick 0 with the button back to "Pause".

## Improvements
- While paused, the counters still read "60 fps" (and a non-zero step time). That appears to be the render/frame rate rather than simulation progress, but a first-time user could read a steady 60 fps as "still running". A small explicit "Paused" state in the counters (or dimming/freezing the fps readout while paused) would make the whole page agree even more unambiguously; currently the stopped state is communicated only by the button label/fill and the frozen tick.

## What works well
- The button itself clearly shows the state: its label flips between "Pause" (running) and "Play" (stopped), reinforced by a colour change to purple when stopped.
- The rest of the page agrees with the button in both directions: tick freezes and the scene is still while "Play" is shown, and both advance/move again when "Pause" is shown.
- The state survives a Reset while paused (tick 0, still "Play"), and resuming afterwards behaves consistently.
