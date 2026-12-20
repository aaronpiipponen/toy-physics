// HUD counters, Pause, Reset, preset and scenario control wiring and the app controller setters.

/**
 * Mount the HUD, buttons and scenario controls and return the app controller. `update(world)`
 * writes the four counters from the world, `setPaused(paused)` sets the Pause button label and
 * `aria-pressed` to the new state then reports it through `hooks.onTogglePause(paused)`,
 * `setSlots(names)` replaces the saved-slot select options and disables the select and Load
 * button when no names are given, and `setScenarioMessage(text)` shows or hides the alert text.
 * Mount calls `setPaused(false)` once, the only `hooks.onTogglePause` call during mount.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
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
  function setSlots(names) {
    const previous = slotSelect.value;
    slotSelect.replaceChildren();
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      slotSelect.appendChild(option);
    }
    if (names.includes(previous)) {
      slotSelect.value = previous;
    } else {
      slotSelect.selectedIndex = names.length === 0 ? -1 : 0;
    }
    const empty = names.length === 0;
    slotSelect.disabled = empty;
    loadSlotButton.disabled = empty;
  }
  function setScenarioMessage(text) {
    scenarioMessage.textContent = text;
    scenarioMessage.hidden = text === "";
  }
  function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  setPaused(false);
  return { update, setPaused, setSlots, setScenarioMessage };
}
