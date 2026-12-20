# Documentation pass for the release

- `js/world.js:24`, `js/world.js:88` and `js/bodies.js:6` - unchanged doc comments join independent clauses with a semicolon, contrary to the documentation style guide; outside this plan's edit bounds and left for the release pass.
- `js/world.js:47` - the `createOpeningState` doc comment calls the cloth patches seeded although only the soft-body loop and rope draw from `world.rng`; reword to name the seeded loop and rope.
- `js/cloth.js:66` - the `makeRope` doc comment says it returns particles to the free end, but `pinEnd` can pin the far end; use a term that covers both.
- `docs/requirements.md:84` - existing prose joins independent clauses with semicolons in the language the documentation style guide covers.
