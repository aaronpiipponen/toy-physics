# Autonomous decisions — plan-e

## 2026-12-16: survey remediation phase E6 (wording fixes only)

Decision: fix the three confirmed one-line defects from the closing
survey (`findings/survey-2026-12-16.md`) in a small remediation phase E6
instead of leaving them or bundling a delta survey round: reword the
merge-state comment at `check.mjs:39-42` to a purely descriptive sentence,
qualify `README.md:24` for the reduced-motion start, and complete the
check description at `README.md:32` with the cap and rolling-mean blocks.

Reason: each fix restores stated intent (REPO-RULES §4 item 13 no
history in permanent files; README claims matching source) with no
behaviour change; easily undoable wording only, inside approved scope.
Per the cleanup loop stop rule, a remediation of small checked one-line
fixes needs no further delta survey, so none is run after E6.

Undo: revert E6's commits on branch plan-e (comment and two README lines).

Also recorded from the survey cross-check, no code change: item 71's
requirement line exists on `main` and arrives at merge (not a survey
failure); the README root-relative documentation link is the
guide-mandated form; req 60's maximum is acceptably stated in code.
