// HUD counters, tool, camera, Pause and Reset button wiring and the app controller setters.

/**
 * Mount the HUD and buttons and return the app controller. update(world) writes the four counter
 * values from the world. setPaused(paused) sets the Pause button label and aria-pressed, then
 * calls hooks.onTogglePause with the same value. setSelectedTool(tool) sets aria-pressed on each
 * tool button to true only for the button whose data-tool matches tool. Camera buttons call
 * hooks.onCameraAction with their data-camera-action value. Mount calls setSelectedTool(null)
 * once and calls setPaused(false) once, so mounting makes one hooks.onTogglePause(false)
 * notification.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')];
  const cameraButtons = [...document.querySelectorAll('[data-group="camera"] button')];

  function setPaused(paused) {
    const nextPaused = Boolean(paused);
    pauseButton.textContent = nextPaused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(nextPaused));
    hooks.onTogglePause(nextPaused);
  }

  function setSelectedTool(tool) {
    for (const toolButton of toolButtons) {
      toolButton.setAttribute("aria-pressed", String(toolButton.dataset.tool === tool));
    }
  }

  for (const toolButton of toolButtons) {
    toolButton.addEventListener("click", () => {
      const pressed = toolButton.getAttribute("aria-pressed") === "true";
      hooks.onSelectTool(pressed ? null : toolButton.dataset.tool);
    });
  }
  for (const cameraButton of cameraButtons) {
    cameraButton.addEventListener("click", () => {
      hooks.onCameraAction(cameraButton.dataset.cameraAction);
    });
  }
  pauseButton.addEventListener("click", () => {
    const paused = pauseButton.getAttribute("aria-pressed") === "true";
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });

  setSelectedTool(null);
  setPaused(false);

  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }

  return { update, setPaused, setSelectedTool };
}
