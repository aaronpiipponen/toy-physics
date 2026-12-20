// HUD counters and Pause, Reset, tool and camera button wiring. An on toggle or a selected tool carries aria-pressed="true".

/**
 * Mount the HUD and buttons and return the world counter update function. `hooks` carries
 * `onReset()`, `onTogglePause(paused)`, `onSelectTool(toolId)` and `onCameraControl(action)`.
 */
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
  const cameraButtons = [
    [document.getElementById("pan-left-button"), "panLeft"],
    [document.getElementById("pan-right-button"), "panRight"],
    [document.getElementById("pan-up-button"), "panUp"],
    [document.getElementById("pan-down-button"), "panDown"],
    [document.getElementById("zoom-in-button"), "zoomIn"],
    [document.getElementById("zoom-out-button"), "zoomOut"],
  ];
  let paused = false;
  let selectedTool = null;
  let selectedButton = null;
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  for (const [button, toolId] of toolButtons) {
    button.addEventListener("click", () => {
      if (selectedTool === toolId) return;
      if (selectedButton !== null) selectedButton.setAttribute("aria-pressed", "false");
      selectedTool = toolId;
      selectedButton = button;
      button.setAttribute("aria-pressed", "true");
      hooks.onSelectTool(selectedTool);
    });
  }
  for (const [button, action] of cameraButtons) {
    button.addEventListener("click", () => {
      hooks.onCameraControl(action);
    });
  }
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
