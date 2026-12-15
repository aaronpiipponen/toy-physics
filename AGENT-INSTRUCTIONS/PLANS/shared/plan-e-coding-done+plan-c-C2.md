# Shared design: plan-e E4 and plan-c C2 (grouped panel)

Pair: `plan-e-coding-done+plan-c-C2`. Plan-e leads; E4 is finished on
plan-e, so the design starts from E4's landed code. Held phase: plan-c `C2`.

## Merged panel order and labels

`header.hud` (aria-label "Playground controls") holds its groups in this
order at the release merge:

1. `section.panel-group[data-group=readout][aria-label=Counters]` — first
   child `h2.panel-group-label` "Counters" (plan-e E4).
2. `section.panel-group[data-group=tools]` — first child
   `h2.panel-group-label` "Tools"; tool buttons Drag, Add body, Add cloth,
   Erase (plan-c C1/C2).
3. `section.panel-group[data-group=controls][aria-label="Simulation
   controls"]` — first child `h2.panel-group-label` "Simulation";
   Pause/Reset (plan-e E4).
4. `section.panel-group[data-group=camera][aria-label=Camera]` — first
   child `h2.panel-group-label` "Camera"; six plain camera buttons
   (plan-c C2).

Every panel group carries an `aria-label` and a visible
`h2.panel-group-label` as its first child. The existing generic rules
cover any group in the sequence: `.panel-group` column layout with 8px
gaps, `.panel-group + .panel-group` visible separation,
`.panel-group-label` text styling, and the `button, select, input`
40px-height rule.

On plan-c's branch alone, C2 adds the camera group right after the tools
group (Pause/Reset are ungrouped there). The merged order above — camera
after Simulation — is the release merge-resolution placement. Neither
resolution phase moves the other branch's markup; the merge places the
camera group after the Simulation group.

## Pressed state

Tool buttons carry `aria-pressed` for the selected tool (plan-c's
existing `button[data-tool]` collection and `renderToolState`). Plan-e
E4's existing `[aria-pressed="true"]` background/border rule renders the
selected tool; no additional pressed-state styling is needed. Camera
buttons carry no `data-tool` and no pressed state.

## What each plan changes on its own branch

- Plan-c resolution phase `C2r` (before held C2): add the visible
  `h2.panel-group-label` "Tools" as first child of the existing tools
  group on plan-c (class only; no E4 styles copied — styling arrives at
  the merge), and record in C2's detail the merged group order and the
  visible "Camera" label for the group C2 adds. No landed markup moves:
  the tools group already sits after the counters, where the merged
  order puts it.
- Plan-e resolution phase: E4's selector-generic rules already cover
  C2's groups, so plan-e needs no behaviour or markup change. Its
  resolution phase is a declaration-only/comment step recording that the
  panel-group rules are generic for groups added in the merged sequence,
  completable on plan-e's branch alone.

## Release merge

Place the groups in the order above, keep Pause/Reset grouped in
Simulation (E4's restructure), keep both visible labels, and confirm at
both widths that no group label or control clips or overlaps. The
phone-width panel check with all groups landed is a merge check, not
resolution-phase work.
