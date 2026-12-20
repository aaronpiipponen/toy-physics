## Phase E5 - Finished presentation at desktop and phone width (frozen contract)

**Status:** done.
**Depends on:** E4 (frozen contract in `phases/done/E4-grouped-panel-and-visible-control-states.md`).

**Contract guarantees:**
- `style.css` shares one caption rule across `.hud::before`, `.readout::before` and `.panel-group::before`: `content: attr(aria-label)`, `font-size: 12px`, `line-height: 1.2`, `font-weight: 600`, `color: #a3a4b8` and `white-space: nowrap`. `header.hud`'s `aria-label="Controls"` renders as a visible panel title as the first flex item, above the `Readout` section, and the section captions take the same secondary tone and weight.
- `style.css` places hover and active rules directly below the `button, select, input` rule and above `[aria-pressed="true"]`:
  - `button:not([aria-pressed="true"]):hover, select:hover, input:hover` sets `background: #4a4c6b` and `border-color: #a3a4b8`.
  - `button:not([aria-pressed="true"]):active, select:active, input:active` sets `background: #a98ae0`, `border-color: #a98ae0` and `color: #232434`.
  The `:not([aria-pressed="true"])` guard keeps a pressed control on the `[aria-pressed="true"]` accent fill while hovered or active. The rules change paint only, in source order hover then active, with no transition, transform, layout property or new breakpoint.
- `[aria-pressed="true"]` keeps `background` and `border-color` `#a98ae0` with `color: #232434` on the control, and `:focus-visible` keeps `outline: 2px solid #a98ae0; outline-offset: 2px`.
- The palette gains only the secondary tone `#a3a4b8`, already used by `js/render.js` for the floor line. `style.css` otherwise keeps `#232434`, `#2e3045`, `#4a4c6b`, `#a98ae0`, `#ececf2`, `system-ui, sans-serif` and the `6px` radius.
- No `index.html`, `js/`, `check.mjs` or `docs/` change, no test function is added or deleted, and no comment names a plan or phase.
- Browser load evidence at commit `657c467` on branch `plan-e`: at 960 by 540 the panel is 240 px wide and the stage 720 px; at 390 by 844 the panel is 130 px and the stage 260 px, with `document.documentElement.scrollWidth` equal to `clientWidth`. The `Controls` title and every `section.readout` and `section.panel-group` caption compute to 12 px, weight 600, line height `14.4px`, color `rgb(163, 164, 184)` and `white-space: nowrap`, staying on one line inside the panel. Reset hovers to `rgb(74, 76, 107)` background and `rgb(163, 164, 184)` border, active shows the `rgb(169, 138, 224)` accent with `rgb(35, 36, 52)` text, and pressed Pause keeps the accent look under hover, with control and section rectangles unchanged across states. The tick advances and the page logs zero console errors at both widths. Screenshots `/tmp/opencode/e5-desktop.png` and `/tmp/opencode/e5-phone.png` were saved and inspected. The browser gate was served on port 8914 under the `toy-physics-serve` lock because port 8912 was held by another session's listener.

**Carry-over findings:** none.
