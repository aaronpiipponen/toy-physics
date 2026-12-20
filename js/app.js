// HUD counters, Pause and Reset buttons, preset selection and saved-scenario control wiring. An on toggle or a selected tool carries aria-pressed="true".

/**
 * Mount the HUD counters, Pause button, Reset button, preset select and saved-scenario controls
 * and return `{ update, setPaused }`. `initiallyPaused` sets the starting pause state and its
 * Pause button text and `aria-pressed`. `setPaused` changes the state, refreshes the Pause button
 * and calls `hooks.onTogglePause(paused)` once. Save, load, export and import call the matching
 * hook and show any thrown error in `#scenario-error`.
 */
export function mountApp(document, hooks, initiallyPaused = false) {
  const tick = document.getElementById("counter-tick");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const presetSelect = document.getElementById("preset-select");
  const slotNameInput = document.getElementById("slot-name");
  const slotSelect = document.getElementById("slot-select");
  const saveButton = document.getElementById("save-button");
  const loadButton = document.getElementById("load-button");
  const exportButton = document.getElementById("export-button");
  const importButton = document.getElementById("import-button");
  const importFile = document.getElementById("import-file");
  const errorOutput = document.getElementById("scenario-error");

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

  function showError(message) {
    errorOutput.textContent = message;
    errorOutput.hidden = false;
  }

  function clearError() {
    errorOutput.textContent = "";
    errorOutput.hidden = true;
  }

  function refreshSlotOptions(selected = "") {
    const names = hooks.getSavedSlotNames();
    slotSelect.replaceChildren();
    if (names.length === 0) {
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "None saved";
      slotSelect.append(empty);
      return;
    }
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      slotSelect.append(option);
    }
    if (names.includes(selected)) slotSelect.value = selected;
  }

  showPaused();
  refreshSlotOptions();

  pauseButton.addEventListener("click", () => {
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  presetSelect.addEventListener("change", () => {
    hooks.onSelectPreset(presetSelect.value);
  });

  saveButton.addEventListener("click", () => {
    const name = slotNameInput.value.trim();
    if (name === "") {
      showError("Enter a slot name.");
      return;
    }
    try {
      hooks.onSaveSlot(name);
      clearError();
      refreshSlotOptions(name);
    } catch (error) {
      showError(error.message);
    }
  });

  loadButton.addEventListener("click", () => {
    const name = slotSelect.value;
    if (name === "") {
      showError("Choose a saved slot.");
      return;
    }
    try {
      hooks.onLoadSlot(name);
      clearError();
    } catch (error) {
      showError(error.message);
    }
  });

  exportButton.addEventListener("click", () => {
    try {
      hooks.onExportScenario();
      clearError();
    } catch (error) {
      showError(error.message);
    }
  });

  importButton.addEventListener("click", () => {
    importFile.click();
  });

  importFile.addEventListener("change", async () => {
    const file = importFile.files[0];
    if (file === undefined) return;
    try {
      await hooks.onImportScenario(file);
      clearError();
    } catch (error) {
      showError(error.message);
    } finally {
      importFile.value = "";
    }
  });

  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }

  return { update, setPaused };
}
