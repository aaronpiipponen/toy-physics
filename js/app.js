// HUD counters, the Pause and Reset buttons, the tool selection buttons and the camera buttons. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD and buttons and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const toolButtons = [
    ["drag", document.getElementById("drag-button")],
    ["addBody", document.getElementById("add-body-button")],
    ["addCloth", document.getElementById("add-cloth-button")],
    ["erase", document.getElementById("erase-button")],
  ];
  let paused = false;
  let selectedTool = null;
  for (const [tool, button] of toolButtons) {
    button.addEventListener("click", () => {
      selectedTool = selectedTool === tool ? null : tool;
      for (const [candidate, candidateButton] of toolButtons) {
        candidateButton.setAttribute("aria-pressed", String(selectedTool === candidate));
      }
      hooks.onSelectTool(selectedTool);
    });
  }
  document.getElementById("pan-left-button").addEventListener("click", () => hooks.onPanCamera(-48, 0));
  document.getElementById("pan-right-button").addEventListener("click", () => hooks.onPanCamera(48, 0));
  document.getElementById("pan-up-button").addEventListener("click", () => hooks.onPanCamera(0, -48));
  document.getElementById("pan-down-button").addEventListener("click", () => hooks.onPanCamera(0, 48));
  document.getElementById("zoom-in-button").addEventListener("click", () => hooks.onZoomCamera(1.25));
  document.getElementById("zoom-out-button").addEventListener("click", () => hooks.onZoomCamera(1 / 1.25));
  document.getElementById("reset-view-button").addEventListener("click", () => hooks.onResetCamera());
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
