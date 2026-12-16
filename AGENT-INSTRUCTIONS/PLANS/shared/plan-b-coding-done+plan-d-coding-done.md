# Shared design: plan-b rigid bodies + plan-d scenarios (version-2 body shape)

Pair: `plan-b-coding-done+plan-d-coding-done`. Agreed by both orchestrators
(plan-b leads). This design extends the settled version-2 design in
`plan-b-coding-done+plan-d-D3.md`; everything there stands except where this
file amends it. Each plan reaches this design with its own code on its own
branch; no commits move between branches. The releases merge both into the
integration branch and resolve remaining textual conflicts to these designs.

## Landed state this starts from

- Plan-b (B1–B3 done): `makePolygon` bodies carry local `points` and no
  `radius`; `sleeping`/`restTimer` are consumed by `stepRigidBodies` (sleeping
  bodies skip integration) and `solveContacts` (sleep update, contact wake,
  grab-target exemption).
- Plan-d (D1–D2 done, D3 active after D3r–D3r4): `serializeWorld`/
  `deserializeWorld` copy a fixed body field set and require a finite `radius`
  on every body; `SCENARIO_VERSION` is 1 on plan-d's branch until the release
  merge.
- Plan-d D3r2 landed one shared id counter: particles and bodies draw ids from
  the same `world.nextId`, so ids are unique across kinds.

## Merged saved shape (version 2 at the release merge)

### Body entries branch on kind

Common fields for both kinds: `id` (integer), `kind`, `position`, `velocity`,
`angle`, `angularVelocity`, `density`, `material`, `mass`, `inertia`.

- A circle entry additionally carries `radius` (finite number) and no `points`.
- A polygon entry additionally carries `points` — the body's local points in
  maker order, copied by value (`{...point}` each): order is outline- and
  contact-significant, and a restored polygon must not alias the saved data
  object. No `radius`.
- Validation is per kind: circle requires a finite `radius`; polygon requires
  `points` to be an array of at least three finite points. Any other `kind`
  string is invalid at load, matching `bodyOutline`'s unknown-kind error.
  `deserializeWorld` restores each body with exactly the merged maker literal
  for its kind.

### Sleeping state persists

`sleeping` (boolean) and `restTimer` (finite number, at least 0) are written
per body and restored verbatim on load. Rationale: plan-d's landed serializer
already persists particle `previous` (the verlet velocity equivalent) for
exact continuation, and bodies get the same treatment. Resetting on load
would wake a settled stack and change its continuing behaviour for no consumer
gain; replay-from-load is already excluded by D3's cleared replay base.

### nextId guard (amended)

`nextId` is validated as a non-negative integer strictly greater than every
saved body id **and every saved particle id** — one shared counter, ids unique
across kinds (plan-d D3r2). This extends the earlier pair's body-only guard;
the maker's next assignment can never duplicate a loaded id of either kind.

### Version and branch state

`SCENARIO_VERSION` becomes 2 at the release merge only. On plan-d's branch the
serializer stays version 1 untouched until the merge — no partial
`sleeping`/`points` handling lands early. D3's `docs/scenarios.md` step keeps
its generic "a format version other than the written one" wording, so the
page needs no change when version 2 lands.

## Resolution phases (each completable on its own branch)

- Plan-b `B3r2` (plan-b has no held coding phase; SV resumes after): a minimal
  docs-only phase extending `docs/bodies.md` with the saved-shape rules —
  kind-branched entries (`radius` vs `points`), `sleeping`/`restTimer`
  persisted verbatim. No code change.
- Plan-d `D3r5` (held D3, active behind it): plan-detail amendment only —
  amends D3's circle-only version-2 enumeration to the kind-branched shape
  plus `sleeping`/`restTimer` persistence and the extended `nextId` guard.
  No product code.

The serializer extension itself — kind-branched entries, sleeping persistence,
the `nextId` guard over both id spaces — is release merge-resolution work on
plan-d's landed `serializeWorld`/`deserializeWorld`, not a resolution-phase
step. Held D3 re-details fresh after D3r5 lands.
