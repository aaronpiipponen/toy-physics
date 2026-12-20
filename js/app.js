// Wires the HUD counters and the Pause and Reset buttons, and marks an on toggle or a selected tool with aria-pressed="true".

/**
 * Mount the HUD counters and the Pause and Reset buttons and return `{ update, setPaused }`.
 * The third argument sets the initial paused state shown on the Pause button, and the mount
 * applies it to the button text and `aria-pressed`. `setPaused` sets that state, refreshes the
 * Pause button display and calls `hooks.onTogglePause`.
 */
export function mountApp(document, hooks, initiallyPaused = false) {
  const tick = document.getElementById("counter-tick");
  const step = document.getElementById("counter-step");
  const fps = document.getElementById("counter-fps");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  let paused = initiallyPaused;
  function showPaused() {
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }
  function setPaused(nextPaused) {
    paused = nextPaused;
    showPaused();
    hooks.onTogglePause(paused);
  }
  showPaused();
  pauseButton.addEventListener("click", () => setPaused(!paused));
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  function update(world, stepMs, frameRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(frameRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  return { update, setPaused };
}
