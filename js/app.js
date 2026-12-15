// HUD counters, Pause and Reset button wiring, and tool selection state.

/** Mount the HUD and buttons and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const toolButtons = document.querySelectorAll("button[data-tool]");
  let selectedTool = "drag";
  function renderToolState() {
    for (const button of toolButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.tool === selectedTool));
    }
  }
  renderToolState();
  for (const button of toolButtons) {
    button.addEventListener("click", () => {
      const tool = button.dataset.tool;
      if (tool === selectedTool) return;
      selectedTool = tool;
      renderToolState();
      hooks.onSelectTool?.(tool);
    });
  }
  let paused = false;
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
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
