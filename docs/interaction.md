# Interaction and presentation

The control panel drives a canvas that renders every particle, constraint and rigid body.

## Tools and pointer input

`js/app.js` wires the tool buttons in the `tools` group. A selected tool carries
`aria-pressed="true"` on its button.

- **Drag** grabs the nearest unpinned particle within 24 CSS pixels, otherwise the body whose
  collision outline contains the pointer. A press records a `grab` event, a move records a `move`
  event and the release records a `release` event. A grabbed particle eases toward the pointer. A
  grabbed body is woken, its velocity eases toward the pointer and its position is never set, so it
  keeps colliding while held.
- **Add body** records an `add-body` event at the pointer with a radius, density and material.
- **Add cloth** records an `add-cloth` event that builds a 5 by 4 patch with its top row pinned at
  the pointer.
- **Erase** hits the nearest particle within 24 CSS pixels, pinned or not, otherwise a body
  outline, and records an `erase` event. Erasing wakes every sleeping body in the world.

Every pointer input enters the world only through `recordEvent` in `js/events.js`, which stamps
the event with the current tick and applies it. Touch pointers use the same path. The canvas has
`touch-action: none`, so dragging does not scroll the page.

## Camera

`js/camera.js` maps CSS pixels to world coordinates. Each pan button or arrow key moves the view
by `PAN_STEP` (60 CSS pixels). Each zoom button or `+`/`-` key scales the view by `ZOOM_FACTOR`
(1.25) around the canvas center, clamped between `MIN_ZOOM` (0.25) and `MAX_ZOOM` (4).

The canvas backing store is sized at `devicePixelRatio` and drawing uses CSS pixel dimensions.
Resizing keeps the camera zoom, updates the world bounds and moves any rigid body back inside.

## Toggles and readout

The `toggles` group holds Pause, Trails, Shapes and Stats. Trails draws the recent positions of
every body and particle. Shapes draws a dashed outline over each collision shape from
`bodyOutline`. Stats shows or hides the one readout region containing the counters. Each on toggle
carries `aria-pressed="true"`.

## Keyboard

- `Space` or `P`: pause and play.
- `N` or `.`: pause and advance one fixed tick.
- `R`: reset to the selected preset.
- `1`, `2`, `3`, `4`: select Drag, Add body, Add cloth or Erase.
- Arrow keys: pan the camera.
- `+` and `-`: zoom the camera.

Key presses inside a form control are left to that control.

## See also

- [Simulation](/docs/simulation.md)
- [Rigid bodies](/docs/rigid-bodies.md)
- [Scenarios](/docs/scenarios.md)
- [Requirements](/docs/requirements.md)
