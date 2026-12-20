# Scope: plan-b (rigid bodies and collision)

- **Authorized unit:** the rigid-body plan, `AGENT-INSTRUCTIONS/PLANS/plan-b/full-plan.md`.
- **Branch and commits:** work on branch `plan-b` in the `plan-b/` worktree; commit whenever useful, never squash, never commit to `main`.
- **Protected:** no build step, backend, dependency or external asset; every asset path stays relative. The shared step-core files `js/world.js` and `js/vec2.js` change only through a coordinator resolution. Other plans' work arrives only through a coordinator resolution or the release merge.
- **P5 opening-state scope:** P5 explicitly authorizes one opening-state edit in `js/world.js`: `createOpeningState` imports `unpinParticle` from `js/cloth.js` and unpins every top-row particle of the opening cloth patch after its top-left corner, so the opening patch drapes under gravity while `makeClothPatch` keeps its pinned-top-row contract. `js/vec2.js`, every other function in `js/world.js` and the substep order stay untouched. No coordinator or parallel cloth-plan session exists in this serial run, and the edit stays on the opening-state side of the file.
- **Publication:** none; nothing is pushed or published.
