// HUD counters, tool, camera, toggle, Pause, Reset, preset and scenario control wiring and the app controller setters.

/**
 * Mount the HUD, controls and return the app controller. `update(world, stepMs, fpsRate)` writes
 * the six counters from the world, the mean step time in milliseconds and the frame rate.
 * `setPaused(paused)` normalizes the value to a boolean, writes the Pause button label and
 * `aria-pressed`, then calls `hooks.onTogglePause` with the boolean. `setSelectedTool(tool)` writes
 * `aria-pressed` on each tool button, true only for the button whose `data-tool` matches `tool`.
 * `setToggle(name, on)` writes `aria-pressed` on the toggle button whose `data-toggle` matches
 * `name`, shows or hides the readout for the `stats` toggle, and throws `unknown toggle: <name>`
 * for an unknown name. `setSelectedPreset(name)` writes the Preset selector, `setSlots(names)`
 * replaces the saved-slot select options with one disabled `No saved slots` option and disables
 * the select and Load button when no names are given, and `setScenarioMessage(text)` shows or
 * hides the alert text. Mounting calls `setSelectedTool(null)` once and calls
 * `setPaused(initialPaused)` once with the document's reduced-motion preference, which is the only
 * `hooks.onTogglePause` call during mount. Tool, camera and toggle clicks call `hooks.onSelectTool`,
 * `hooks.onCameraAction` and `hooks.onToggle`.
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
  const replayButton = document.getElementById("replay-button");
  const presetSelect = document.getElementById("preset-select");
  const slotNameInput = document.getElementById("slot-name-input");
  const saveSlotButton = document.getElementById("save-slot-button");
  const slotSelect = document.getElementById("slot-select");
  const loadSlotButton = document.getElementById("load-slot-button");
  const exportButton = document.getElementById("export-button");
  const importInput = document.getElementById("import-input");
  const scenarioMessage = document.getElementById("scenario-message");
  const toolButtons = [...document.querySelectorAll('[data-group="tools"] button')];
  const cameraButtons = [...document.querySelectorAll('[data-group="camera"] button')];
  const readout = document.querySelector(".readout");
  const toggleButtons = [...document.querySelectorAll('[data-group="toggles"] button[data-toggle]')];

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

  function setToggle(name, on) {
    const toggleButton = toggleButtons.find((button) => button.dataset.toggle === name);
    if (toggleButton === undefined) throw new Error(`unknown toggle: ${name}`);
    const nextOn = Boolean(on);
    toggleButton.setAttribute("aria-pressed", String(nextOn));
    if (name === "stats") readout.hidden = !nextOn;
  }

  for (const toolButton of toolButtons) {
    toolButton.addEventListener("click", () => {
      const pressed = toolButton.getAttribute("aria-pressed") === "true";
      hooks.onSelectTool(pressed ? null : toolButton.dataset.tool);
    });
  }
  for (const cameraButton of cameraButtons) {
    cameraButton.addEventListener("click", () => {
      hooks.onCameraAction(cameraButton.dataset.cameraAction);
    });
  }
  for (const toggleButton of toggleButtons) {
    toggleButton.addEventListener("click", () => {
      const pressed = toggleButton.getAttribute("aria-pressed") === "true";
      hooks.onToggle(toggleButton.dataset.toggle, !pressed);
    });
  }
  pauseButton.addEventListener("click", () => {
    const paused = pauseButton.getAttribute("aria-pressed") === "true";
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  replayButton.addEventListener("click", () => {
    hooks.onReplayScenario();
  });
  presetSelect.addEventListener("change", () => {
    hooks.onSelectPreset(presetSelect.value);
  });
  saveSlotButton.addEventListener("click", () => {
    hooks.onSaveScenario(slotNameInput.value);
  });
  loadSlotButton.addEventListener("click", () => {
    hooks.onLoadScenario(slotSelect.value);
  });
  exportButton.addEventListener("click", () => {
    hooks.onExportScenario();
  });
  importInput.addEventListener("change", () => {
    const file = importInput.files[0];
    importInput.value = "";
    if (file) hooks.onImportScenario(file);
  });

  function setSelectedPreset(name) {
    presetSelect.value = name;
  }

  function setSlots(names) {
    const previous = slotSelect.value;
    slotSelect.replaceChildren();
    if (names.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No saved slots";
      option.disabled = true;
      option.selected = true;
      slotSelect.appendChild(option);
      slotSelect.disabled = true;
      loadSlotButton.disabled = true;
      return;
    }
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      slotSelect.appendChild(option);
    }
    if (names.includes(previous)) {
      slotSelect.value = previous;
    } else {
      slotSelect.selectedIndex = 0;
    }
    slotSelect.disabled = false;
    loadSlotButton.disabled = false;
  }

  function setScenarioMessage(text) {
    scenarioMessage.textContent = text;
    scenarioMessage.hidden = text === "";
  }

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

  return {
    update,
    setPaused,
    setSelectedTool,
    setToggle,
    setSelectedPreset,
    setSlots,
    setScenarioMessage,
  };
}
