// HUD counters, the Pause and Reset buttons and the Drag tool selection. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD and buttons and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const dragButton = document.getElementById("drag-button");
  let paused = false;
  let selectedTool = null;
  dragButton.addEventListener("click", () => {
    selectedTool = selectedTool === "drag" ? null : "drag";
    dragButton.setAttribute("aria-pressed", String(selectedTool === "drag"));
    hooks.onSelectTool(selectedTool);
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
