# Scope: plan-d (scenarios and replay)

- **Authorized unit:** the scenarios plan, `AGENT-INSTRUCTIONS/PLANS/plan-d/full-plan.md`.
- **Branch and commits:** work on branch `plan-d` in the `plan-d/` worktree; commit whenever useful, never squash, never commit to `main`.
- **Protected:** no build step, backend, dependency or external asset; every asset path stays relative. The shared app-state files `js/app.js` and `index.html` change only through a coordinator resolution. Other plans' work arrives only through a coordinator resolution or the release merge.
- **Publication:** none; nothing is pushed or published.
