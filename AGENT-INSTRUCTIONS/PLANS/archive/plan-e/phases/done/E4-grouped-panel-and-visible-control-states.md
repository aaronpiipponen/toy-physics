# E4 - Grouped panel and visible control states (done)

## Frozen contract

- `header.hud` in `index.html` carries `aria-label="Playground controls"` and is the one panel region, distinct from the canvas stage by its `#2e3045` background and `#4a4c6b` bottom border.
- The header holds two `section.panel-group` groups, each with a non-empty `aria-label`, a `data-group` value and a visible `h2.panel-group-label`: `data-group="readout"` labelled "Counters" wrapping the six `span.counter` elements, and `data-group="toggles"` labelled "Playback" wrapping the Pause and Reset buttons. `.panel-group + .panel-group` carries the visible separation (left border and padding).
- Presentation rules are by element and attribute selector only (`button`, `[aria-pressed="true"]`, `.panel-group`), never by control id, so groups and controls added later take the same look. No empty group exists for a control this tree does not have.
- Every `button` has `min-height:40px`. `.counter` keeps `font-size:15px` and carries `white-space:nowrap`. Group labels are 12 px, 600 weight, `margin:0`, `white-space:nowrap`. Controls sit at least 8 px apart inside groups and in the header flex gap.
- `js/app.js` `mountApp(document, hooks)` sets `aria-pressed` on the Pause button from the one local `paused` flag, at mount and on every click, together with its "Play"/"Pause" label. The pressed control shows `background:#a98ae0; border-color:#a98ae0; color:#232434` on itself. Reset is a momentary action and carries no `aria-pressed`.
- `check.mjs` fails with a thrown `Error` naming the offending opening tag when a `section.panel-group` lacks an `aria-label`, a `data-group`, or a visible `<h2>` label inside the section.

## Invariants later phases depend on

- The panel width-fraction clauses from the plan text do not apply to this tree: the panel is a wrapping top header, not a sidebar (recorded in the plan's autonomous decisions for E4, not in product files). Canvas dominance is the standing proof instead: the header panel area is smaller than the canvas stage area at desktop width.
- `prefers-reduced-motion` starts the page paused through the same `paused` flag, so a reduced-motion start shows the pressed Pause state and the "Play" label before any click.
- No state is stored for this phase. The pressed state lives only in the DOM attribute the stylesheet reads.
