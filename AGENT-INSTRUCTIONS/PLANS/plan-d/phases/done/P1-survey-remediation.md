## Phase P1 - Survey remediation

**Status:** done.
**Depends on:** the closing survey `findings/2026-12-20-closing-survey.md`, D2 (`phases/done/D2-save-load-export-and-import.md`), D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`) and D3r2/D3r3 (`phases/done/`).
**Gate level:** standard.

**Contract:**
- `js/world.js` `deserializeWorld(data, width, height)` rejects duplicate entity ids across the shared particle and body id space before building a world: two particles sharing an id, two bodies sharing an id, or a body sharing a particle id all call `fail("particle and body ids must be unique")`. The check runs after the particle and body field loops and before constraint endpoint validation, so every duplicate throws one `Error` before anything is built. The existing per-field validation, the `particleIds` constraint endpoint check, the unvalidated extra settings keys and per-kind fields, and the version 1 record shape are unchanged. The doc comment for `deserializeWorld` names the shared-id condition among the conditions that throw.
- `check.mjs`, in the existing single top-level script:
  - The serialization fixture sets four extra plain fields before serializing: `savedWorld.settings.extraSetting`, `savedWorld.particles[0].extraParticle`, `savedWorld.constraints[0].extraConstraint` and `savedWorld.bodies[0].extraBody`, each `"kept"`. The fixture asserts all four survive `serializeWorld`, the JSON round trip and `deserializeWorld`, with the constraint's extra field kept beside its resolved endpoint objects.
  - Before the loaded constraint loop, the fixture asserts `loadedWorld.constraints.length === savedWorld.constraints.length`.
  - `badRecordCases` adds three inline entries: a duplicate particle id, a duplicate body id, and a body id that names an existing particle; the existing loop proves each throws an `Error` with a non-empty message.
  - Both assertions and the three cases extend the existing fixture. No test function was added or deleted (0/0).
- `docs/scenarios.md` states that **Opening** uses fixed placements and the other five presets place their content from the world seed, and that **Save** trims surrounding whitespace from the slot name before storing it under the trimmed name and reports `Enter a slot name.` when the trimmed name is empty. No other page changes; `docs/requirements.md` items 43 and 48 stay unchanged.

**Invariants kept:**
- `deserializeWorld` keeps one validation error path (`fail`) and validates before building anything; no recovery path, secondary schema, legacy format or extra field validation was added. Generic plain-field copying through `clonePlain` and the endpoint id serialization rule are unchanged.
- `js/world.js` stays DOM-free; no build step, backend, dependency, external asset, absolute path or network call was added. `js/main.js`, `js/app.js`, `index.html`, `style.css`, `js/scenarios.js`, `js/events.js` and `docs/requirements.md` are untouched.
- Prose follows the documentation style guide: present tense, current behavior only, no plan or phase ids and no history words. `docs-pass.md` stays `None`.

**Recorded run and gates:**
- Receipt revision `70c14e2..9d17d0f`. Fast gate passed: `node check.mjs` printed `ok`; `node --check` passed for `js/world.js` and `check.mjs`; `python3 -m py_compile serve.py` passed; `git diff --check` was clean. The browser-load gate passed on port 8912 under the `toy-physics-serve` lock: desktop 1280x800 moved tick 50 to 231 and phone 390x844 moved tick 48 to 230, with bodies 3, particles 60 and constraints 104, zero console or page errors and screenshots inspected; the own server PID was stopped, the port confirmed closed and the lock released. Not run: slow gate (none declared in the phase). No test function added or deleted. The advancer inspected the diff and worktree at `9d17d0f`, found no findings, and reused the passing evidence on that unchanged revision.

**Guarantees later phases rely on:**
- `deserializeWorld(data, width, height)` keeps its signature and rejects any shared id among particles and bodies with the message `invalid scenario: particle and body ids must be unique` before building, alongside the D2 validation conditions.
- The `check.mjs` serialization fixture keeps its extra plain fields on settings, particle, constraint and body, proves their round trip through serialize, JSON and load, asserts loaded constraint count equality and carries the three duplicate-id `badRecordCases` entries.
- `docs/scenarios.md` is the page that states the Opening fixed placements and the slot-name trimming behavior; `js/main.js` `onSaveScenario` trims the name and rejects an empty trimmed name with `Enter a slot name.`.
- The closing survey note remains the record for the accepted, pre-existing and release-merge findings; the release merge-resolution pass settles body validation by kind or shape for radius-less polygon bodies (finding 10) on top of this validation.
