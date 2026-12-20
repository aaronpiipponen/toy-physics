// HUD counters, Pause and Reset button wiring, tool selection and camera buttons. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD, buttons, tools and camera controls and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const toolButtons = [
    [document.getElementById("drag-button"), "drag"],
    [document.getElementById("add-body-button"), "addBody"],
    [document.getElementById("add-cloth-button"), "addCloth"],
    [document.getElementById("erase-button"), "erase"],
  ];
  let paused = false;
  let selectedTool = null;
  for (const [button, tool] of toolButtons) {
    button.addEventListener("click", () => {
      selectedTool = selectedTool === tool ? null : tool;
      for (const [otherButton, otherTool] of toolButtons) {
        otherButton.setAttribute("aria-pressed", String(selectedTool === otherTool));
      }
      hooks.onSelectTool(selectedTool);
    });
  }
  const panButtons = [
    [document.getElementById("pan-left-button"), -1, 0],
    [document.getElementById("pan-right-button"), 1, 0],
    [document.getElementById("pan-up-button"), 0, -1],
    [document.getElementById("pan-down-button"), 0, 1],
  ];
  for (const [button, horizontalSteps, verticalSteps] of panButtons) {
    button.addEventListener("click", () => {
      hooks.onPan(horizontalSteps, verticalSteps);
    });
  }
  document.getElementById("zoom-in-button").addEventListener("click", () => {
    hooks.onZoom(1);
  });
  document.getElementById("zoom-out-button").addEventListener("click", () => {
    hooks.onZoom(-1);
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
