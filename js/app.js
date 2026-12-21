// HUD counters, button and toggle wiring, tool selection, camera buttons and keyboard controls, with aria-pressed="true" on an on toggle or a selected tool.

/**
 * Mount the HUD, buttons, tools, camera controls, toggles and keyboard controls and return the
 * world counter update function.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const readout = document.getElementById("readout");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const trailsButton = document.getElementById("trails-button");
  const collisionShapesButton = document.getElementById("collision-shapes-button");
  const statsButton = document.getElementById("stats-button");
  const toolButtons = [
    [document.getElementById("drag-button"), "drag"],
    [document.getElementById("add-body-button"), "addBody"],
    [document.getElementById("add-cloth-button"), "addCloth"],
    [document.getElementById("erase-button"), "erase"],
  ];
  let paused = false;
  let trailsOn = false;
  let collisionShapesOn = false;
  let statsOn = true;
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
  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  }
  pauseButton.addEventListener("click", () => {
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  trailsButton.setAttribute("aria-pressed", String(trailsOn));
  collisionShapesButton.setAttribute("aria-pressed", String(collisionShapesOn));
  statsButton.setAttribute("aria-pressed", String(statsOn));
  trailsButton.addEventListener("click", () => {
    trailsOn = !trailsOn;
    trailsButton.setAttribute("aria-pressed", String(trailsOn));
    hooks.onToggleTrails(trailsOn);
  });
  collisionShapesButton.addEventListener("click", () => {
    collisionShapesOn = !collisionShapesOn;
    collisionShapesButton.setAttribute("aria-pressed", String(collisionShapesOn));
    hooks.onToggleCollisionShapes(collisionShapesOn);
  });
  statsButton.addEventListener("click", () => {
    statsOn = !statsOn;
    statsButton.setAttribute("aria-pressed", String(statsOn));
    readout.hidden = !statsOn;
  });
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "p") {
      setPaused(!paused);
      event.preventDefault();
    } else if (key === ".") {
      hooks.onStep();
      event.preventDefault();
    } else if (key === "r") {
      hooks.onReset();
      event.preventDefault();
    }
  });
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
