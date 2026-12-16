// HUD counters, view toggles and keyboard controls, and tool, Pause and Reset button wiring.

/** Mount the HUD and buttons and return the world counter update function. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const toolButtons = document.querySelectorAll("button[data-tool]");
  const toggleButtons = document.querySelectorAll("button[data-toggle]");
  const counterElements = document.querySelectorAll(".counter");
  let selectedTool = "drag";
  function renderToolState() {
    for (const button of toolButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.tool === selectedTool));
    }
  }
  function selectTool(tool) {
    if (tool === selectedTool) return;
    selectedTool = tool;
    renderToolState();
    hooks.onSelectTool?.(tool);
  }
  renderToolState();
  for (const button of toolButtons) {
    button.addEventListener("click", () => selectTool(button.dataset.tool));
  }
  const toggleState = { trails: false, shapes: false, stats: true };
  function renderToggleState() {
    for (const button of toggleButtons) {
      button.setAttribute("aria-pressed", String(toggleState[button.dataset.toggle]));
    }
  }
  renderToggleState();
  for (const button of toggleButtons) {
    button.addEventListener("click", () => {
      const name = button.dataset.toggle;
      toggleState[name] = !toggleState[name];
      const on = toggleState[name];
      renderToggleState();
      if (name === "stats") {
        for (const element of counterElements) element.hidden = !on;
      }
      hooks.onToggleView?.(name, on);
    });
  }
  let paused = false;
  function togglePause() {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    hooks.onTogglePause(paused);
  }
  pauseButton.addEventListener("click", togglePause);
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  document.addEventListener("keydown", (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    const typing = target && ((typeof target.closest === "function" && target.closest("input, textarea, select")) || target.isContentEditable);
    if (typing) return;
    const onButton = target && typeof target.closest === "function" && target.closest("button");
    if (onButton && event.code === "Enter") return;
    switch (event.code) {
      case "Space":
        event.preventDefault();
        togglePause();
        break;
      case "KeyR":
        event.preventDefault();
        hooks.onReset();
        break;
      case "Period":
        event.preventDefault();
        hooks.onStepOnce?.();
        break;
      case "Digit1":
        event.preventDefault();
        selectTool("drag");
        break;
      case "Digit2":
        event.preventDefault();
        selectTool("body");
        break;
      case "Digit3":
        event.preventDefault();
        selectTool("cloth");
        break;
      case "Digit4":
        event.preventDefault();
        selectTool("erase");
        break;
      case "Enter":
        event.preventDefault();
        hooks.onActivateTool?.();
        break;
      default:
        break;
    }
  });
  // A focused button generates its click from the Space keyup, so canceling that keyup cancels the click.
  document.addEventListener("keyup", (event) => {
    if (event.code !== "Space") return;
    const target = event.target;
    const typing = target && ((typeof target.closest === "function" && target.closest("input, textarea, select")) || target.isContentEditable);
    if (typing) return;
    if (target && typeof target.closest === "function" && target.closest("button")) event.preventDefault();
  });
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
