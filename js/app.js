// HUD counters, Pause and Reset button wiring, preset selection reporting and scenario controls.

/** Mount the HUD and buttons and return the counter update, the paused state setter and the preset setter. */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const step = document.getElementById("counter-step");
  const fps = document.getElementById("counter-fps");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const presetSelect = document.getElementById("preset-select");
  const slotNameInput = document.getElementById("slot-name");
  const saveSlotButton = document.getElementById("save-slot");
  const slotSelect = document.getElementById("slot-select");
  const loadSlotButton = document.getElementById("load-slot");
  const exportButton = document.getElementById("export-scenario");
  const importFileInput = document.getElementById("import-file");
  const replayButton = document.getElementById("replay-button");
  const scenarioMessage = document.getElementById("scenario-message");
  let appliedPreset = presetSelect.value;
  let presetMenuOpen = false;
  presetSelect.addEventListener("change", () => {
    appliedPreset = presetSelect.value;
    presetMenuOpen = false;
    scenarioMessage.textContent = "";
    hooks.onPresetChange?.(presetSelect.value);
  });
  presetSelect.addEventListener("click", () => {
    if (!presetMenuOpen) {
      presetMenuOpen = true;
      return;
    }
    presetMenuOpen = false;
    if (presetSelect.value === appliedPreset) {
      scenarioMessage.textContent = "";
      hooks.onPresetChange?.(presetSelect.value);
    }
  });
  presetSelect.addEventListener("focusout", () => {
    presetMenuOpen = false;
  });
  // The paused flag, the Pause button label and its aria-pressed value change together on this one path.
  let paused = false;
  function applyPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }
  applyPaused(Boolean(hooks.initialPaused));
  pauseButton.addEventListener("click", () => {
    applyPaused(!paused);
    hooks.onTogglePause(paused);
  });
  resetButton.addEventListener("click", () => {
    scenarioMessage.textContent = "";
    hooks.onReset();
  });
  function populateSlotOptions() {
    const names = hooks.listSlotNames?.() ?? [];
    slotSelect.replaceChildren();
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "";
    slotSelect.append(emptyOption);
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      slotSelect.append(option);
    }
  }
  populateSlotOptions();
  saveSlotButton.addEventListener("click", () => {
    const name = slotNameInput.value.trim();
    if (!name) {
      scenarioMessage.textContent = "Enter a slot name to save.";
      return;
    }
    try {
      hooks.onSaveSlot(name);
      populateSlotOptions();
      slotSelect.value = name;
      slotNameInput.value = "";
      scenarioMessage.textContent = `Saved scenario as ${name}.`;
    } catch (error) {
      scenarioMessage.textContent = `Could not save scenario: ${error.message}`;
    }
  });
  loadSlotButton.addEventListener("click", () => {
    const name = slotSelect.value;
    if (!name) {
      scenarioMessage.textContent = "Choose a saved slot to load.";
      return;
    }
    try {
      hooks.onLoadSlot(name);
      scenarioMessage.textContent = `Loaded scenario ${name}.`;
    } catch (error) {
      scenarioMessage.textContent = `Could not load scenario: ${error.message}`;
    }
  });
  exportButton.addEventListener("click", () => {
    try {
      hooks.onExport();
      scenarioMessage.textContent = "Exported scenario.";
    } catch (error) {
      scenarioMessage.textContent = `Could not export scenario: ${error.message}`;
    }
  });
  importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files?.[0];
    try {
      if (!file) throw new Error("No file selected.");
      await hooks.onImportFile(file);
      scenarioMessage.textContent = "Imported scenario.";
    } catch (error) {
      scenarioMessage.textContent = `Could not import scenario: ${error.message}`;
    } finally {
      importFileInput.value = "";
    }
  });
  replayButton.addEventListener("click", () => {
    try {
      hooks.onReplay();
      scenarioMessage.textContent = "Replayed scenario.";
    } catch (error) {
      scenarioMessage.textContent = `Could not replay scenario: ${error.message}`;
    }
  });
  // The readout group holds the single set of counter outputs, and update writes each counter quantity once.
  function update(world, stepMs, frameRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(frameRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  function setPaused(nextPaused) {
    applyPaused(nextPaused);
  }
  function setPreset(name) {
    presetSelect.value = name;
    appliedPreset = name;
  }
  return { update, setPaused, setPreset };
}
