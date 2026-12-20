// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD and control panel and return the counter update and paused-state setters. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const dragButton = document.getElementById("drag-button");
  const toolButtons = [
    [dragButton, "drag"],
    [document.getElementById("add-body-button"), "addBody"],
    [document.getElementById("add-cloth-button"), "addCloth"],
    [document.getElementById("erase-button"), "erase"],
  ];
  const cameraButtons = [
    [document.getElementById("pan-left-button"), "pan", "left"],
    [document.getElementById("pan-right-button"), "pan", "right"],
    [document.getElementById("pan-up-button"), "pan", "up"],
    [document.getElementById("pan-down-button"), "pan", "down"],
    [document.getElementById("zoom-in-button"), "zoom", "in"],
    [document.getElementById("zoom-out-button"), "zoom", "out"],
  ];
  let paused = false;
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  for (const [button, tool] of toolButtons) {
    button.addEventListener("click", () => {
      for (const [otherButton, otherTool] of toolButtons) {
        otherButton.setAttribute("aria-pressed", String(otherTool === tool));
      }
      hooks.onToolChange(tool);
    });
  }
  for (const [button, kind, direction] of cameraButtons) {
    button.addEventListener("click", () => {
      if (kind === "pan") hooks.onPan(direction);
      else hooks.onZoom(direction);
    });
  }
  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = nextPaused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(nextPaused));
  }
  return { update, setPaused };
}
