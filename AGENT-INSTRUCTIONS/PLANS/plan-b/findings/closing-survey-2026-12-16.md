# Closing survey — plan-b (rigid bodies and collision), 2026-12-16

Method: four independent read-only area scouts (bodies module; hash/SAT/solver;
step order and integration; tests and docs), then one independent cross-check
scout verifying all 27 claims against the tree (23 confirmed, 4 partly true
with corrections recorded inline). Scope: branch `plan-b` at `9a1fda6`
implementation evidence, requirements items 15–26, 28, 30 (held-body clause),
39 and 58.

## Verified sound

- Step order, `nextId`, outline-based drawing and the frozen B1–B3 contracts
  hold on this branch; the settled shared designs (pullGrab-first, snapshot
  shape, version-2 shape) are respected where they apply.
- Deterministic id-pair order in hash pairs and contacts; makers, disc/polygon
  mass and inertia, floor factors, SAT axis-aligned cases, impulse magnitudes
  for equal circles, stack settle-and-sleep in the specified two-circle scene.

## Findings for remediation (proposed phase B4)

Real defects toward the intended behaviour, small enough for one phase:

1. **Face contact point is a corner** (`js/collision.js` support, first maximal
   point wins): head-on face-to-face hits apply the normal impulse off-centre
   and gain spurious spin; the off-centre check passes partly on this artefact
   and never asserts `point.y`. Fix: face support point is the midpoint of the
   points achieving the extreme dot product; rework the off-centre check onto
   genuinely offset centres with signed/magnitude angular assertions.
2. **Containment depth misreported**: depth is projection-intersection length,
   not escape penetration, so a contained body under-separates.
3. **Circle–polygon axis uses closest vertex**, not closest boundary point, so
   an edge-interior feature can yield wrong depth/normal.
4. **Normal orientation hole**: when the centre-delta dot is 0 the axis sign is
   winding-determined; positional correction can push a pair inward.
5. **Material validation bypass**: `MATERIALS[material] === undefined` accepts
   inherited names (`"toString"`, `"constructor"`), yielding `NaN` pair values
   in the solver. Fix with an own-property check in both makers.
6. **Test gaps with cheap proofs**: wake-on-contact (req 25 second half),
   unknown-material throw, right-wall contact, multi-pair ordering, and
   pre-solve circle–circle SAT are unasserted. Add assertions; strengthen the
   friction-magnitude assert beyond "below initial".
7. **Wording**: `js/world.js:34` still says "falling circles";
   `docs/bodies.md:35` claims a centre-line contact produces no angular change
   (false for friction torque); `docs/bodies.md:29` omits that all four passes
   re-correct; `docs/bodies.md:51` misattributes the wall clamp to the body
   step; polygon points' centred-on-origin precondition is unstated.
8. **Duplicated wake assignments** in `stepRigidBodies` instead of calling
   `wakeBody` — one-line convergence.

## User-review list (decisions and known limitations, no fix proposed now)

- **CreateWorld/solver slot text conflict**: B3 placed `solveContacts` between
  the body step and the cloth pass, displacing cloth from settled step 3; the
  later settlements never name a solver slot. Subsystems are disjoint (likely
  nil observable difference); the release merge must pick one placement and
  update the settlement text.
- **Req 58 sleeping cost**: sleeping bodies are still hashed and SAT-tested
  eight times per tick (4 passes × 2 substeps); sleeping saves integration
  only. Island-level skipping was deliberately excluded in B3's design.
- **Wake threshold vs req 25 plain text**: contact wake requires the other
  body's linear speed over 20 units/s (frozen B3 contract), not any movement.
- **Floor spin**: the floor block never changes `angularVelocity` and damping
  is linear-only, so a spinning body keeps spinning at the floor. Polygons
  have no spawner in the UI on this branch, so exposure is via presets/tests
  only. Floor friction/restitution are also hardcoded rather than read from
  `MATERIALS` (identical values while only `default` exists).
- **Maker preconditions unenforced by frozen design**: convexity, centred
  polygon points, positive radius/density are caller preconditions (B2/B3
  simplicity statements); only degenerate area and unknown material throw.
- **Duplicate floor paths**: `stepRigidBodies` floor response plus
  `collideBodies` positional re-clamp after the solver; documented, retained
  as a safety clamp.
- **Over-wide body at a wall**: `collideBodies` satisfies only the left wall
  (no midpoint rule like resize has).
- **Req 39 colours / req 30 grab / req 58 thousands**: not provable on this
  branch — one body colour, grab is merge-supplied, scaling proof is the
  225-body structural check. These close at the final merge and user test.
- **`docs/bodies.md` Resizing/Erasing** describes merged contracts whose code
  arrives at the release merge (settled in B3r); becomes true at that merge.

## Evidence reuse

Implementation evidence stands at `1fee899` (B3) plus `c2f9a9e` doc
corrections and `9a1fda6` (B3r docs). No code changed during the survey.
