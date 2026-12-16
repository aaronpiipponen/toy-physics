## Phase E2 - Responsive layout and accessibility

**Status:** done.
**Depends on:** E1 (done, `phases/done/E1-performance-counts-and-the-stress-preset.md`).

**Contract later phases depend on:**
- Every `button` in `index.html` carries text or a non-empty `aria-label`, every `select` and `input` carries a non-empty `aria-label`, and `check.mjs` fails naming the offending element when one does not. The check is the item 62 proof for controls present or added later.
- The focus rule in `style.css` is `button:focus-visible, select:focus-visible, input:focus-visible` with `outline: 2px solid #a98ae0` and `outline-offset: 2px`, applied by element so controls added later take the same outline.
- Reduced motion starts paused through the one Pause state: `js/main.js` reads `matchMedia("(prefers-reduced-motion: reduce)")` once at load into `startPaused`, seeds both pause flags from it, passes `startPaused` to `mountApp`, and `js/app.js` initialises its flag and the button label ("Play" when paused) from `hooks.startPaused === true`. The first click resumes.
- The page-level phone-width half of item 64 holds on the starting tree: no horizontal scroll at 390 by 844 and no overlapping header controls. The `.hud` rule stays a wrapping flex row and `#scene` stays `width: 100%; height: 100%` inside the flex `.stage`.
