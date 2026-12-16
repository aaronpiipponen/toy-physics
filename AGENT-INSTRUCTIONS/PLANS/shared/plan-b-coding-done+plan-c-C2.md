# Shared design: plan-b rigid bodies + plan-c tools/camera (C2)

Pair: `plan-b-coding-done+plan-c-C2`. Agreed by both orchestrators (plan-b leads).
Each plan reaches this design with its own code on its own branch; no commits move
between branches, and neither branch is merged, rebased or cherry-picked onto the
other. The releases merge both into the integration branch and resolve remaining
textual conflicts to this design.

## Landed state this starts from

- Plan-b (B1–B3 done): `bodyOutline(body)` returns `{kind:"circle",center,radius}`
  or `{kind:"polygon",points}` in world space; `collideBodies` clamps by outline
  extents; `MATERIALS`, `wakeBody`, `sleeping`/`restTimer` and the
  `solveContacts` impulse solver are landed; `js/render.js` draws polygons by
  outline points.
- Plan-c (C1 done, C2 detailed): `bodyOutline` is circle-only; `drawWorld` reads
  `outline.center`/`outline.radius` with the grab mark at `radius+6`;
  `nearestGrabbable` distances `outline.center`; `outlineContains` already
  handles convex polygons. C2 as detailed adds `resizeWorld` clamping by
  `body.radius` and an erase with no sleeping handling, premised on
  `wakeBody`/`sleeping` not existing — the merge falsifies that premise.

## Merged contracts

### One outline read

Plan-b's landed `bodyOutline` is the only outline read at the merge — hash,
SAT, clamps, draw and hit testing. Plan-c's circle-only version does not survive.

### Drawing and hit testing

- Body fill branches on outline kind (plan-b's render): circle arc as today,
  polygon path through the outline points filled `#ececf2`.
- Grab mark: a grabbed circle keeps the `radius+6` arc; a grabbed polygon gets
  its outline points path stroked in the grab-mark color `#ff8a7a` (no radius
  exists to expand).
- Hit testing: polygon bodies distance by `body.position`, circles by
  `outline.center`; `outlineContains` is unchanged.

### resizeWorld clamps by outline extents

Plan-c C2's `resizeWorld` clamps by the outline extents of each body — circle
`center ± radius`, polygon min/max of its outline points, the same extent
computation plan-b's `collideBodies` uses — shifting `position` so the extents
sit inside the resized world, with the midpoint rule when a body is wider or
taller than the resized world, and the velocity component zeroed when a clamp
pushed against that wall. Resize shifts are positional only and do not wake
sleeping bodies, matching plan-b's wall/floor clamps; wake happens only through
contact or grab per B3.

### Erase wakes the remaining bodies

The merged `erase` case, beside removing the item, its referencing constraints
and clearing a grab on it, calls `wakeBody` on every remaining body. A sleeping
body resting on the erased body would otherwise float forever: `stepRigidBodies`
skips it, no contact wakes it, and the sleep update keeps it asleep at zero
velocity. Wake-all-remaining is the one simple deterministic rule, with no
contact-graph logic. `addBody` needs nothing: the new body is awake and the B3
contact-wake rule covers resting stacks. On plan-c's branch `wakeBody` does not
exist, so this line is merge-supplied (see below).

### check.mjs at the merge

Both branches' appended blocks coexist textually. Plan-c's exact grab-order
assertions (the `143.75` constant under `windX = 0`) are verified in the release
pass and recomputed only if merged dynamics actually move the endpoint: the
assertion is on the pullGrab-first particle path, which body-step damping does
not touch, but the release pass proves it either way.

## Resolution phases (each completable on its own branch)

- Plan-b `B3r` (plan-b has no held coding phase left; B1–B3 are done): a minimal
  docs-only phase extending `docs/bodies.md` with the resize and erase contracts
  above — outline-extent clamps, no wake on resize, erase wakes the remaining
  bodies. No code change: every plan-b-side adaptation already landed in B2/B3.
- Plan-c `C2r4` (held C2; C2r, C2r2 and C2r3 are taken): updates C2's detail so
  `resizeWorld` is specified against `bodyOutline` extents from the start
  (circle extents on plan-c's branch today, polygon extents at the merge with no
  edit to the extent computation), drops the "no `wakeBody`/`sleeping`" rule and
  the radius clamp, and records erase's wake-all-remaining as a merge-supplied
  line. C2's erase case as implemented on plan-c removes item, constraints and
  grab clearing only.

Anything needing the other plan's landed code — the polygon draw and grab-mark
branch, the hit-testing distance fix, the erase `wakeBody` line, and the
`createWorld`/`stepWorld` unions from the earlier pair settlements — is release
merge-resolution work to this design, not a resolution-phase step. Held C2 is
re-detailed fresh after C2r4 against this design.
