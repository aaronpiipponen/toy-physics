# E5 - Finished presentation at desktop and phone width (done)

## Frozen contract

- The plain `button` face in `style.css` is `background:#232434` with `color:#ececf2`, a 1 px `#4a4c6b` border, `min-height:40px` and `cursor:pointer`, so a plain control reads against the `#2e3045` `.hud` panel behind it.
- `button:hover, select:hover, input:hover` shows `background:#4a4c6b`. `button:active, select:active, input:active` shows `background:#a98ae0; color:#232434`. Both rules sit between the plain `button` rule and the `[aria-pressed="true"]` rule in that order, and the pressed rule keeps its accent face (`background:#a98ae0; border-color:#a98ae0; color:#232434`) under hover and press, with higher or equal specificity from the attribute selector.
- Presentation rules are by element and attribute selector only, never by control id. `button:focus-visible, select:focus-visible, input:focus-visible` keeps `outline:2px solid #a98ae0; outline-offset:2px` after the pressed rule.
- No transition or animation: hover, press and pressed faces appear at once.
- The grouped panel, the counter readout and the canvas scene layout from E4 are unchanged by this phase.

## Invariants later phases depend on

- A `select` or `input` added to the panel takes the same hover, active, pressed and focus faces from these element rules without a stylesheet change.
- The pressed Pause cycle from E4 is unchanged: `aria-pressed="true"` shows the Play label and stopped ticks, and removing it restores the plain face and the Pause label.
