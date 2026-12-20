// HUD counters and Pause, Reset and Drag button wiring. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD and buttons and return the world counter update function. `hooks` carries `onReset()`, `onTogglePause(paused)` and `onSelectTool(toolId)`. */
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
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  dragButton.addEventListener("click", () => {
    if (selectedTool === "drag") return;
    selectedTool = "drag";
    dragButton.setAttribute("aria-pressed", "true");
    hooks.onSelectTool(selectedTool);
  });
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
