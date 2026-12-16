## Phase B3r2 - Saved body shape (done)

**Frozen contract:**

- `docs/bodies.md` section "Saved body shape" states the kind-branched saved-body rules: common fields `id` (integer), `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass` and `inertia`; a circle entry additionally carries a finite `radius` and no `points`, a polygon entry additionally carries `points` and no `radius`.
- `points` holds the body local points in maker order, copied by value with `{ ...point }` per point, with no aliasing of the saved data object.
- Validation is per kind (circle: finite `radius`; polygon: an array of at least three finite points), and any other `kind` value is invalid at load, matching the unknown-kind error of `bodyOutline`.
- A load restores each body with exactly the maker literal for its kind (`makeFallingCircle` or `makePolygon`), with the saved field values in place of the maker defaults.
- `sleeping` (boolean) and `restTimer` (finite, at least `0`) are written per body and restored verbatim, so a restored sleeping body skips integration until a contact or a grab wakes it.
- No code, test, configuration or other documentation page changed on this branch. The serializer that writes and reads this shape is release merge-resolution work, and the section states no version number, `nextId` rule or legacy shape. Verified at `e0806dc`: changed-section re-read against the shared design and `js/bodies.js`, `git diff --check` clean, zero new test functions.
