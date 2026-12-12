# Scope: plan-c (interaction and the interim panel)

- **Authorized unit:** the interaction plan, `AGENT-INSTRUCTIONS/PLANS/plan-c/full-plan.md`.
- **Branch and commits:** work on branch `plan-c` in the `plan-c/` worktree; commit whenever useful, never squash, never commit to `main`.
- **Protected:** no build step, backend, dependency or external asset; every asset path stays relative. The shared app-state files `js/app.js` and the panel in `index.html` change only through a coordinator resolution. Other plans' work arrives only through a coordinator resolution or the release merge.
- **Publication:** none; nothing is pushed or published.
