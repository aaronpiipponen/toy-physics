# Autonomous decisions (plan-a)

- 2026-12-16 — Group the closing survey's small fixes (cloth.js header
  wording, docs/cloth.md `kinds` empty-default line, four missing check.mjs
  assertions) into one remediation phase after survey acceptance, rather
  than spreading them or treating coverage gaps as defects. Reason: all are
  small, checked, within frozen contracts; code behaviour is unchanged.
  Undo: reject at survey acceptance and the items stay as recorded gaps in
  `findings/survey-2026-12-16.md`.
- 2026-12-16 — Reuse A3's browser-load evidence for the survey's final
  browser check instead of queueing for the `toy-physics-serve` lock held by
  plan-b's B2 gate. Reason: SVr after A3 touched only `check.mjs`; the page
  and modules are byte-identical to the verified `ced26b5` tree. Undo: rerun
  a browser load at UT/release time (UT stories exercise the page anyway).
