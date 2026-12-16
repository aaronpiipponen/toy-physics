# Autonomous decisions — plan-b

Routine, easily undoable decisions taken under autonomous mode. Each entry: decision, reason, how to undo.

## 2026-12-16 — Re-detail B1 before implementing; proceed without a coordinator

- **Decision:** Do not start B1's implementer on the current phase file. Send B1 back to a fresh phase-advancer (DETAIL ACTIVE) to re-detail it from the actual tree, keeping B1's outcome from full-plan.md (rigid circles from `makeFallingCircle` with angle/angular velocity/mass/inertia, `stepRigidBodies` replacing `stepFallingBodies` in `stepWorld`, floor contact friction 0.4 / restitution 0.2).
- **Reason:** Orchestrator acceptance check found the phase's "Current state (verified)" invents/misstates the starting tree: actual `js/bodies.js` (22 lines) has `makeFallingCircle(world, position, radius)` returning `{kind, position, velocity, radius}` and `stepFallingBodies(world, dt)` with a 0.5 bounce; no `id`/`density`/`material`/`sleeping`/`wakeBody`/`bodyOutline`/`pullGrab`/grab/events exist. An implementer needs the real signatures; fields the plan's seams assume must be decided explicitly in the re-detail, not silently invented.
- **How to undo:** Revert the phase file change the advancer makes and re-run the acceptance check with corrected facts supplied directly.
- **Decision:** The "shared step-core files change only through a coordinator resolution" rule in B1 does not block B1: no coordinator watches this serial run, and full-plan.md's binding design rules explicitly assign the `stepWorld` body-step edit to this plan's B1.
- **Reason:** User's run brief states no coordinator and no parallel plan; blocking on a coordinator that does not exist would stall the authorized loop.
- **How to undo:** If a coordinator is later linked, restore the rule and route `js/world.js`/`js/vec2.js` edits through it.
