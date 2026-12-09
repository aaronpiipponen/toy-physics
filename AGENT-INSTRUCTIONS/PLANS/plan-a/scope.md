# Scope: plan-a (cloth and soft bodies)

- **Authorized unit:** the cloth and soft bodies plan, `AGENT-INSTRUCTIONS/PLANS/plan-a/full-plan.md`.
- **Branch and commits:** work on branch `plan-a` in the `plan-a/` worktree; commit whenever useful, never squash, never commit to `main`.
- **Protected:** no build step, backend, dependency or external asset; every asset path stays relative. The shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution. Other plans' work arrives only through a coordinator resolution or the release merge.
- **Publication:** none; nothing is pushed or published.
