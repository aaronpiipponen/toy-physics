# Documentation pass for the release

- `js/render.js` - the `drawWorld` doc comment says it draws cloth constraints, but it strokes every entry of `world.constraints`, including soft-body and rope constraints.
- `js/app.js` - the module header mentions `aria-pressed` for a selected tool, but the module wires only Pause and Reset (pre-existing stale comment).
