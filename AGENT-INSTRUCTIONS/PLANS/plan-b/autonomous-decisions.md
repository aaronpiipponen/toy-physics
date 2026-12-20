# Autonomous decisions (plan-b)

## 1. Body-step call swap in `js/world.js` (B1, B2, B3)

- **Decision:** In this serial run no coordinator and no parallel cloth-plan session exists. The active phases' build plans may make the planned body-side edits inside `js/world.js` (B1: import and call `stepRigidBodies` in place of `stepFallingBodies`, keeping `pullGrab` before it and the substep order otherwise unchanged). `js/vec2.js` is not touched unless a phase's build plan requires it.
- **Reason:** `scope.md` and the phase's MUST NOT name a coordinator resolution for shared step-core files, while `full-plan.md` and the detailed phase explicitly scope this body-step replacement to plan-b. No coordinator exists in this run; refusing the edit would block the plan's first phase without protecting any concurrent work.
- **Undo:** Revert the phase's commits touching `js/world.js`; the change is a one-line import/call swap and changes no step order.
