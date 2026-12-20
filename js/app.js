// HUD counters and Pause and Reset button wiring. An on toggle or a selected tool carries aria-pressed="true".

/**
 * Mount the HUD and buttons and return the counter update function. The update function takes
 * the world, the mean step time in milliseconds and the frame rate. When the document view
 * matches a reduced-motion preference, mounting starts paused and applies that state to the
 * Pause button and the onTogglePause hook.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const step = document.getElementById("counter-step");
  const fps = document.getElementById("counter-fps");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  let paused = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function applyPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  }
  pauseButton.addEventListener("click", () => {
    applyPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  applyPaused(paused);
  return function update(world, stepMs, fpsRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(fpsRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
