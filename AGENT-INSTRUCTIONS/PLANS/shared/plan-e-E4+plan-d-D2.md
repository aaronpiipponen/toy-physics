# Shared design: pair plan-e-E4+plan-d-D2

Settlement between plan-e (held phase E4, resolution phase E4r) and plan-d (held phase D2, resolution phase D2r). Each plan reaches this design with its own code on its own branch. Commits never move between plan branches, no branch is merged, rebased or cherry-picked onto another, and the release merge resolves textual conflicts by this design.

## 1. Panel markup (`index.html`)

- Plan-e/E4 turns the four existing `section.panel-group` sections (`data-group` `tools`, `toggles`, `scenarios`, `camera`) into labelled sidebar sections: each gets as its first child `<h2 class="group-label" id="group-<data-group>-label">Name</h2>` and `aria-labelledby="group-<data-group>-label"` replaces its `aria-label`. `section.readout` stays `aria-label="Readout"` with its stacked counters.
- Plan-d/D2 puts all its save/load/export/import controls inside the existing `scenarios` panel group after its `h2.group-label`, beside the preset select and Reset. It adds no new panel group and changes no group id.
- D2 keeps D1's landed preset contract: `#preset-select` stays inside the `scenarios` group and `hooks.onSelectPreset(name)` stays wired through `mountApp`.
- Every D2 button and select has visible text and every D2 input has an `aria-label`, so E2's accessible-name check in `check.mjs` passes.
- E4r adds no D2 controls; D2r adds no E4 panel restructuring.

## 2. Styling boundary (`style.css`)

- Plan-e/E4 alone owns the sidebar layout (`body` row, `.hud` column at most 25% of the viewport on desktop and one third on phone width, `.stage` flex), readout/group stacking and borders, `.group-label`, `button, select, input` minimum 40 px height, `[aria-pressed="true"]` fill `#5a1e9c` and border `#a98ae0`, and the `max-width: 600px` width/font query.
- Presentation stays by selector only: never a control id or `data-group` value in CSS. D2's controls inherit the same look automatically; D2r adds no CSS.
- D2 controls must fit the 130 px phone panel without clipping; D2 labels are normal text inside the group.

## 3. Paused-state contract (`js/app.js`, `js/main.js`)

- `mountApp(document, hooks, initiallyPaused = false)` owns one local `paused` state and one local display updater that writes the Pause/Play text and `aria-pressed`.
- `mountApp` applies `initiallyPaused` at mount so the Pause/Play text and `aria-pressed` reflect it.
- `mountApp` returns `{ update, setPaused }`. `update(world, stepMs, frameRate)` is unchanged.
- `setPaused(paused)` sets that state, refreshes the Pause/Play text and `aria-pressed` through the same updater, and calls `hooks.onTogglePause(paused)`.
- A Pause click toggles the state and uses the same updater and hook.
- `js/main.js` destructures `const { update, setPaused } = mountApp(document, hooks, paused)` with the E2 reduced-motion initial `paused` value. Its frame-loop `paused` flag is fed by `hooks.onTogglePause`.
- D2's load or import calls `setPaused(savedPaused)` to restore the saved paused or playing state, which updates the display and feeds `hooks.onTogglePause`.
- `js/main.js` keeps its selected-preset tracking; Reset and a preset selection change rebuild the selected preset. E4r keeps the same existing handlers when adopting the new `mountApp` return shape; D2r keeps them alongside save/load/import/export.
- E4r updates plan-e's `js/app.js` and `js/main.js` to this return shape with no D2 behavior. D2r implements D2 against the same shape.

## 4. `check.mjs` and `js/main.js` merge

- Both branches' checks stay additively in the one `check.mjs` script: plan-e's clock, catch-up, rolling-mean and accessible-name checks; D1's preset checks; and D2's save/load round-trip checks. Neither plan removes the other's, and E4r's additions must not assert D2 controls' absence.
- `js/main.js` combines plan-e's clock, step timing, frame-rate and reduced-motion paused state with plan-d's selected preset, save/load/import/export and `setPaused` wiring.
- D2r owns the save format, storage keys and load/import code; E4r does not touch them.
