# Scope: plan-a (cloth and soft bodies)

- **Authorized unit:** the cloth and soft bodies plan, `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md`.
- **Branch and commits:** work on branch `plan-a` in the `plan-a/` worktree; commit whenever useful, never squash, never commit to `main`.
- **Protected:** no build step, backend, dependency or external asset; every asset path stays relative. This is a serial run with no parallel plans, so the shared step-core files `js/world.js` and `js/vec2.js` are edited only within this plan's authorized phases; other plans' work arrives only through a release merge.
- **Publication:** none; nothing is pushed or published.
