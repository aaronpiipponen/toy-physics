## Phase A5 - User-test remediation: counters expectation, rope swing, soft loop shape (done)

**Frozen contract:**

- The opening scene builds three falling circles, so the bodies counter reads 3 from tick 0. The counters story B expectation reads 3, matching those three circles.
- `createWorld` settings carry `kinds: { rope: { damping: 0.999 } }` by default. Rope particles read that override through the existing per-kind damping seam in `integrateParticles`, while every other kind reads the world damping. `windX` stays 120 and `gravityY` stays 900. This supersedes the A4 frozen line stating `kinds` is an empty object by default.
- `makeSoftBody` adds diametral constraints for even segment counts: particle `i` joins particle `i + segments / 2` for `i` in the first half, with rest length from the placed positions. Odd segment counts add none. This supersedes the A2 frozen line stating no chord constraints. Perimeter and closing constraints, placement, and id stamping do not change.
- The opening scene holds 118 particles and 193 constraints (188 plus 5 diametral constraints on the 10-segment ring). This supersedes the A3 frozen 188 count.
- Diametral constraints sit in `world.constraints`, so the tearing filter in `solveClothConstraints` and the existing constraint draw loop in `js/render.js` apply to them with no solver or renderer change.
- `check.mjs` asserts the 193 count, a rope free-end x range over 20 pixels across ticks 600 to 1200 with the pinned end fixed and all 7 rope constraints present, and a landed soft ring at tick 1200 with bounding-box height over 60 pixels, polygon area over 3000, and minimum y below 500. All sit inside the A2r region before the single final `console.log("ok");`. The 2 pixel settle bound, ids, `nextId`, tearing, and pinning proofs hold unchanged.
- `docs/cloth.md` states the rope damping default and the diametral constraints for even segment counts.
