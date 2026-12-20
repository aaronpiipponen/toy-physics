// HUD counters, Pause, Reset and preset selection wiring and the app controller setters.

/**
 * Mount the HUD and buttons and return the app controller. `update(world)` writes the four
 * counters from the world, and `setPaused(paused)` sets the Pause button label and
 * `aria-pressed` to the new state then reports it through `hooks.onTogglePause(paused)`.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const presetSelect = document.getElementById("preset-select");
  function setPaused(paused) {
    const nextPaused = Boolean(paused);
    pauseButton.textContent = nextPaused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(nextPaused));
    hooks.onTogglePause(nextPaused);
  }
  pauseButton.addEventListener("click", () => {
    const paused = pauseButton.getAttribute("aria-pressed") === "true";
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  presetSelect.addEventListener("change", () => {
    hooks.onSelectPreset(presetSelect.value);
  });
  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  return { update, setPaused };
}
