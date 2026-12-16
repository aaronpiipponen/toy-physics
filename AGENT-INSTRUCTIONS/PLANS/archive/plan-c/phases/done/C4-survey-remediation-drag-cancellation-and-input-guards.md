## Phase C4 - Survey remediation: drag cancellation and input guards (done)

**Frozen contract:**

- `createPointerTools` in `js/interaction.js` tracks which pointer started a drag, including the keyboard drag started through `activate(point)`. A `pointermove`, `pointerup` or `pointercancel` from any other pointer neither steers nor ends the drag, and the existing block on a second `pointerdown` while dragging stays. A matched end, a tool change away from Drag and the keyboard Enter toggle still record exactly one `release` through `endDrag()`.
- `cancelDrag()` on the returned pointer-tools object clears drag state and records no event. `onReset` in `js/main.js` calls it before replacing the world, so a held pointer moved or released after a reset records nothing against the fresh world and throws nothing. The recorded-event contract is unchanged: `move` and `release` with no grab still throw in `applyEvent`.
- `onReset` also zeroes the frame accumulator beside replacing the world and the trail store.
- The one `keydown` listener in `js/app.js` ignores every key while typing in an `input`, `textarea`, `select` or contenteditable target. Space and Enter stay native only on a `button` target; R, Period and Digits 1 to 4 on a focused button keep their actions. This supersedes the C3 frozen clause leaving Space and Enter to native activation on form-field targets.
- `resizeWorld` in `js/world.js` clamps `world.grab.point` inside the new bounds and leaves the grab target grabbed. A size-changing `resize` in `js/main.js` replaces the trail store beside `resizeWorld`; a same-size resize clears nothing.
- `docs/interaction.md` states the Space focus condition and that shortcuts do not act while typing, the Enter release only when that press started a Drag grab, the 24-point trail cap, and the 48px pan step and 1.25 and 0.8 zoom factors.
