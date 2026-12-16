// HUD counters, preset selection, scenario controls and Pause and Reset button wiring.

/** Mount the HUD and buttons and return the world counter update function. */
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
  const scenarioStatus = document.getElementById("scenario-status");
  let paused = false;
  function showStatus(message) {
    scenarioStatus.textContent = message;
  }
  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  update.setPaused = (next) => {
    paused = next;
    pauseButton.textContent = paused ? "Play" : "Pause";
    hooks.onTogglePause(next);
  };
  pauseButton.addEventListener("click", () => {
    update.setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  presetSelect.addEventListener("change", () => {
    hooks.onPresetChange(presetSelect.value);
  });
  saveButton.addEventListener("click", () => {
    const name = slotName.value.trim();
    try {
      hooks.onSaveScenario(name);
      showStatus(`saved scenario "${name}"`);
    } catch (error) {
      showStatus(error.message);
    }
  });
  loadButton.addEventListener("click", () => {
    const name = slotName.value.trim();
    try {
      hooks.onLoadScenario(name);
      showStatus(`loaded scenario "${name}"`);
    } catch (error) {
      showStatus(error.message);
    }
  });
  exportButton.addEventListener("click", () => {
    try {
      const result = hooks.onExportScenario();
      const blob = new Blob([result.text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.download = result.filename;
      anchor.href = url;
      anchor.click();
      URL.revokeObjectURL(url);
      showStatus("exported scenario");
    } catch (error) {
      showStatus(error.message);
    }
  });
  importFile.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      await hooks.onImportScenario(text);
      showStatus("imported scenario");
    } catch (error) {
      showStatus(error.message);
    } finally {
      importFile.value = "";
    }
  });
  replayButton.addEventListener("click", () => {
    try {
      hooks.onReplayScenario();
      showStatus("replayed scenario");
    } catch (error) {
      showStatus(error.message);
    }
  });
  return update;
}
