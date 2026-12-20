// HUD counters, tool, camera, toggle, Pause and Reset button wiring and the app controller setters.

/**
 * Mount the HUD and buttons and return the app controller. update(world) writes the four counter
 * values from the world. setPaused(paused) sets the Pause button label and aria-pressed, then
 * calls hooks.onTogglePause with the same value. setSelectedTool(tool) sets aria-pressed on each
 * tool button to true only for the button whose data-tool matches tool. setToggle(name, on) sets
 * aria-pressed on the toggle button whose data-toggle matches name, sets the readout's hidden
 * attribute for the stats toggle, and throws `unknown toggle: <name>` for an unknown name. Camera
 * buttons call hooks.onCameraAction with their data-camera-action value. Toggle buttons call
 * hooks.onToggle with their data-toggle value and the next on state. Mount calls
 * setSelectedTool(null) once and calls setPaused(false) once, so mounting makes one
 * hooks.onTogglePause(false) notification.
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
  const readout = document.querySelector(".readout");
  const toggleButtons = [...document.querySelectorAll('[data-group="toggles"] button[data-toggle]')];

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

  function setToggle(name, on) {
    const toggleButton = toggleButtons.find((button) => button.dataset.toggle === name);
    if (toggleButton === undefined) throw new Error(`unknown toggle: ${name}`);
    const nextOn = Boolean(on);
    toggleButton.setAttribute("aria-pressed", String(nextOn));
    if (name === "stats") readout.hidden = !nextOn;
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
  for (const toggleButton of toggleButtons) {
    toggleButton.addEventListener("click", () => {
      const pressed = toggleButton.getAttribute("aria-pressed") === "true";
      hooks.onToggle(toggleButton.dataset.toggle, !pressed);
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

  return { update, setPaused, setSelectedTool, setToggle };
}
