// HUD counters, tool, Pause and Reset button wiring and the app controller setters.

/**
 * Mount the HUD, tool, Pause and Reset controls and return the app controller.
 *
 * `update(world, stepMs, fpsRate)` writes the six counters from the world, the mean step time in
 * milliseconds and the frame rate. `setPaused(paused)` normalizes the value to a boolean, writes
 * the Pause button label and `aria-pressed`, then calls `hooks.onTogglePause` with the boolean.
 * `setSelectedTool(tool)` writes `aria-pressed` on each tool button, true only for the button
 * whose `data-tool` matches `tool`. Mounting calls `setSelectedTool(null)` once and calls
 * `setPaused(initialPaused)` once with the document's reduced-motion preference, which is the
 * only `hooks.onTogglePause` call during mount.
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
  const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')];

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

  pauseButton.addEventListener("click", () => {
    const paused = pauseButton.getAttribute("aria-pressed") === "true";
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });

  setSelectedTool(null);
  const initialPaused = document.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setPaused(initialPaused);

  function update(world, stepMs, fpsRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(fpsRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }

  return { update, setPaused, setSelectedTool };
}
