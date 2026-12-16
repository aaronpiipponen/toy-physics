## Phase E5 - Finished presentation at desktop and phone width

**Status:** done.
**Depends on:** E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`) and E5r (`phases/done/E5r-declare-panel-group-rules-generic.md`).

The `button` rule in `style.css` carries no `font: inherit` declaration; the `button, select, input` element rule supplies the inherited font and the 40px minimum height for every control. `style.css` carries one hover rule by element selector, `button:hover:not([aria-pressed="true"]), select:hover, input:hover`, with background `#3a3d5c`, placed before the `[aria-pressed="true"]` rule, so an unpressed control responds on hover and a pressed control keeps the pressed background `#5a1e9c` while hovered. No markup, script, rendering or simulation value changed. Acceptance screenshots live in the plan folder `findings/E5-desktop-960x540.png` and `findings/E5-phone-390x844.png`.
