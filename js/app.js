// HUD counters and control panel wiring. An on toggle or a selected tool carries aria-pressed="true".

/** Mount the HUD and control panel, wire the controls to their hooks, and return the counter updater and paused-state setter. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const presetSelect = document.getElementById("preset-select");
  const slotName = document.getElementById("slot-name");
  const saveButton = document.getElementById("save-button");
  const loadButton = document.getElementById("load-button");
  const exportButton = document.getElementById("export-button");
  const importFile = document.getElementById("import-file");
  const replayButton = document.getElementById("replay-button");
  const notice = document.getElementById("scenario-notice");
  let paused = false;
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  presetSelect.addEventListener("change", () => {
    hooks.onPresetChange(presetSelect.value);
  });
  async function runScenarioAction(action) {
    try {
      await action();
      notice.textContent = "";
    } catch (error) {
      notice.textContent = error.message;
    }
  }
  saveButton.addEventListener("click", () => {
    runScenarioAction(() => hooks.onSave(slotName.value));
  });
  loadButton.addEventListener("click", () => {
    runScenarioAction(() => hooks.onLoad(slotName.value));
  });
  exportButton.addEventListener("click", () => {
    runScenarioAction(() => hooks.onExport());
  });
  importFile.addEventListener("change", () => {
    const file = importFile.files[0];
    importFile.value = "";
    runScenarioAction(() => hooks.onImport(file));
  });
  replayButton.addEventListener("click", () => {
    runScenarioAction(() => hooks.onReplay());
  });
  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = nextPaused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(nextPaused));
  }
  return { update, setPaused };
}
