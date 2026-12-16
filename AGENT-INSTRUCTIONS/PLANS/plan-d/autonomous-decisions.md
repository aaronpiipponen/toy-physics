# Autonomous decisions — plan-d

- 2026-12-16 — Survey remediation grouped as one phase D4 (all confirmed
  in-scope small defects from `findings/survey-2026-12-16.md`) rather than
  several phases. Reason: every fix is small and in the same touched files;
  one phase, one verification story. Undo: split D4 before detailing.
- 2026-12-16 — Settings restore made generic in D4 (restore the full validated
  settings object instead of three explicit keys) instead of leaving the
  dropped-merged-keys gap to the release merge. Reason: confirmed contract
  error in the shared design's spread claim; generic restore is smaller than
  enumerating merged keys and inherits correctly at merge. Undo: revert to
  explicit keys in D4.
