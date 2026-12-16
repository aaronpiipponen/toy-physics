## Phase C3r - Stats toggle and the one readout (done)

**Frozen contract:**

- At the release merge exactly one readout region exists: the polish plan's readout group holding `counter-tick`, `counter-bodies`, `counter-particles` and `counter-constraints`. Plan-d's provisional `section.readout` and `#stats-*` outputs collapse into it and drop.
- C3's Stats toggle collects `.counter` elements at mount in `mountApp` and sets `hidden = !on` on every collected element. Post-collapse that collection is the one readout group's spans, so Stats off hides the readout whole, including the tick, bodies and particles quantities item 52 shows. No state leaves scenario stats visible while the HUD counters are hidden, and no separate hide scope for scenario stats exists. Pre-merge on plan-c's branch there is no scenario-stats section, so C3 behaviour there is unchanged.
- One merged `update(world)` writes each quantity once to the `counter-*` nodes, whether hidden or not. Plan-d's `#stats-*` writes drop with their outputs at the merge. No second counter collection and no second update function exists.
- This phase changed no product code, markup, style, test or `docs/` page on this branch; it amended only the held C3 detail (Scope, Simplicity statement, build step 4, Rules / MUST NOT, Acceptance test, Completion checklist).
