// HUD counters, preset selection and Pause and Reset button wiring.

/** Mount the HUD and buttons and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const presetSelect = document.getElementById("preset-select");
  let paused = false;
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  if (presetSelect && typeof hooks.onPresetChange === "function") {
    presetSelect.addEventListener("change", () => {
      hooks.onPresetChange(presetSelect.value);
    });
  }
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
