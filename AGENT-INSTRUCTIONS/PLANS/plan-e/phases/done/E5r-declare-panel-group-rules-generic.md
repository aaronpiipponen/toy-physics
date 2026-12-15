## Phase E5r - Declare panel-group rules generic

**Status:** done.
**Depends on:** E4 (`phases/done/E4-grouped-panel-and-visible-control-states.md`).

`style.css` carries one declaration comment immediately above the `.panel-group` rule: "The panel-group rules apply to every group in the header sequence." The panel-group, adjacent-group, panel-group-label, element-control and `[aria-pressed="true"]` rules apply by selector to every group and control, with no rule naming a group by id or `data-group` value and no per-group copy. No rule value, selector, declaration, markup, script or behaviour changed.
