## Phase A4 - Survey remediation: test and cloth documentation fixes

**Status:** done.

**Frozen contract:**
- `check.mjs` stays a single script with 0 new test functions. It no longer re-checks soft-body constraint endpoints that its filter already guarantees, and it checks that an unknown event type throws without matching the error message text.
- `check.mjs` covers per-kind gravity and damping overrides (a kind's damping override replaces the world damping for its particles and leaves `world.settings.damping` unchanged), `settings.constraintIterations` (`0` skips constraint corrections and `1` restores a stretched pair to its rest length), the responsive opening layout checks (patches side by side with the right patch lower and opening particles and bodies inside the canvas), the opening scene holding 227 constraints at tick 600 with every length within 2 pixels of rest length, pinned particles ignoring wind while free particles drift with it, and the tearing boundaries: a compressed pair below rest length survives and a stretched pair with both endpoints pinned tears past `settings.stretchLimit`.
- `docs/cloth.md` states that integration, wall clamps and constraint corrections leave a pinned particle at its position, and that a pointer grab in `world.grab` moves its target through `pullGrab` regardless of the `pinned` flag. Its pinning section states that a pin holds against integration, wall clamps and constraint corrections until an unpin, and that a pointer grab moves its target independently of the pin.
- The `check.mjs` description in `docs/cloth.md` matches the coverage the extended script checks.
- Product modules and behavior are unchanged in this phase; `pullGrab` keeps moving a grabbed target regardless of `pinned`, and grab behavior belongs to the interaction plan.
