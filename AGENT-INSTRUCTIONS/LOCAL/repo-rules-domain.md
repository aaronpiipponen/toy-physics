## 1. What this repo is

A static soft-body/cloth and rigid-body physics playground in plain ES modules with no dependencies and no build step. It runs from the repository root as plain files. `index.html` is the page, `js/main.js` owns the frame loop, and each other module in `js/` holds one concept. There is no experiment directory.

---

## 2. Hard invariants: never violate

These bind product code. Experiments follow only the binding list in `REPO-RULES.md` §0a.

1. No build step, backend, dependency or external asset. Every asset loads by a relative path, so the page works at a domain root and under a GitHub Pages project sub-path.
2. All randomness comes from the one seeded generator in `js/rng.js`, and the simulation core advances in fixed ticks, so a saved scenario replays to identical positions at a given tick.
3. Fluid simulation and cloth self-collision stay out of the playground.
4. **Never defer a phase.** Every plan and phase in this project's plans is already scoped to be
   completable on its own branch, in the order the plan's status table lists them. Run them in
   that order: never skip, defer, reorder, or leave `planned` a phase while waiting for another
   plan's work to land, a merge, or a release. The only phases that may run outside their table
   position are resolution phases (`<id>r`) created by a coordinator pair settlement. If a phase
   seems to need another plan's landed code, that need was settled when the phase was scoped:
   complete it on this branch from the shared design, or stop and report — never defer it.

If a task seems to require violating an invariant, stop and ask.

---

## 3. Code style and documentation

- One concept per module in `js/`; shared types live in the module that defines the concept.
- DOM-free core modules import no DOM API, so `check.mjs` imports them in Node.
- Every module starts with a comment line saying what it holds.

---

## 3b. Test and review exceptions

- **What to test here.** Deterministic headless checks (drop, stack, cloth settle, replay equality) through `check.mjs`, and browser checks at desktop width and at phone width through the local static server.
