# Report A: control-panel/panel-groups-at-desktop-width

## Steps and results
- Step: Opened `http://127.0.0.1:8911/` at the configured 1280x720 desktop viewport and inspected the panel and canvas.
  Result: pass
  Actual: A 300px-wide left control panel sits beside a 980px-wide canvas. The panel has a darker surface and a visible vertical boundary against the canvas, so it reads as a distinct region, and the canvas is clearly the largest visible area. The panel shows the labelled sections `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera`, in that order, with `Pause` under `Toggles` and `Reset` under `Scenarios`.
- Step: Clicked `Pause` under `Toggles`.
  Result: pass
  Actual: The button changed to `Play` and gained a highlighted lavender state, while remaining within the `Toggles` section. Clicking it again returned it to `Pause`.
- Step: Clicked `Reset` under `Scenarios`.
  Result: pass
  Actual: The `Reset` button stayed in its section; the readout's tick value dropped to 544 and the scene returned to its starting arrangement. The readout labels and right-aligned values remained aligned.
- Step: Checked the page at the same viewport for overflow and hierarchy.
  Result: pass
  Actual: The page stays at scroll 0 of 720 with no scrolling needed. All five section headings, the two controls, and the readout fit in the viewport, and the canvas occupies about three quarters of the page width.

## Improvements
- `Tools` and `Camera` currently show a heading with no visible content beneath it, which makes those sections look unfinished. Either hide empty sections or show their intended content or a brief placeholder.
- Section headings such as `Tools`, `Toggles`, `Scenarios` and `Camera` are smaller and lower-contrast than the readout values. A slightly stronger heading treatment would make the group names easier to scan.

## What works well
- The panel's background, vertical boundary and fixed width separate it cleanly from the canvas without competing with it visually.
- All required section labels are present, and `Pause` and `Reset` sit unambiguously inside `Toggles` and `Scenarios` respectively.
- The readout is compact and easy to scan, with labels left-aligned and values consistently right-aligned.
- Buttons span the panel's inner width, have clear labels and an obvious active state.
- The whole panel and canvas fit at the desktop viewport without scrolling.
