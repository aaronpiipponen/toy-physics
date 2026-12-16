// HUD counters, view toggles and keyboard controls, Pause and Reset button wiring, preset selection reporting and scenario controls.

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
  function togglePause() {
    applyPaused(!paused);
    hooks.onTogglePause(paused);
  }
  pauseButton.addEventListener("click", togglePause);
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
        scenarioMessage.textContent = "";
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
