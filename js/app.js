// HUD counters, Pause and Reset button wiring and tool selection. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD, buttons and tools and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const dragButton = document.getElementById("drag-button");
  let paused = false;
  let dragSelected = false;
  dragButton.addEventListener("click", () => {
    dragSelected = !dragSelected;
    dragButton.setAttribute("aria-pressed", String(dragSelected));
    hooks.onSelectTool(dragSelected ? "drag" : null);
  });
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
