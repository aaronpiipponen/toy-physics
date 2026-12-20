// HUD counters and Pause and Reset button wiring, where an on toggle or a selected tool carries aria-pressed="true".

/**
 * Mount the HUD and buttons and return the world counter update function.
 * `initialPaused` puts the Pause button in the paused state on mount when true.
 */
export function mountApp(document, hooks, initialPaused) {
  const tick = document.getElementById("counter-tick");
  const step = document.getElementById("counter-step");
  const fps = document.getElementById("counter-fps");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  let paused = initialPaused;
  function renderPaused() {
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }
  renderPaused();
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    renderPaused();
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  return function update(world, stepMs, frameRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(frameRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
