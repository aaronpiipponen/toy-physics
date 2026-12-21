// HUD counters and panel wiring for Pause, Reset, presets, save, load, export, import and replay.
//
// The Pause button shows Play while paused and Pause while playing, and carries
// aria-pressed="true" while paused.
import { PRESETS, listSlotNames, saveSlot, loadSlot } from "./scenarios.js";

function downloadScenario(document, scenario) {
  const blob = new Blob([JSON.stringify(scenario, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "scenario.json";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/** Mount the HUD, panel controls and scenario error line and return the world counter update function. */
export function mountApp(document, hooks) {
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
  const replayButton = document.getElementById("replay-button");
  const errorText = document.getElementById("scenario-error");
  let storage;
  for (const preset of PRESETS) {
    const option = document.createElement("option");
    option.value = preset.name;
    option.textContent = preset.name;
    presetSelect.append(option);
  }
  presetSelect.value = PRESETS[0].name;
  presetSelect.addEventListener("change", () => {
    hooks.onSelectPreset(presetSelect.value);
  });
  let paused = false;
  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(paused);
  }
  pauseButton.addEventListener("click", () => {
    setPaused(!paused);
  });
  resetButton.addEventListener("click", () => {
    hooks.onReset();
  });
  function refreshSlotSelect(preferred) {
    slotSelect.replaceChildren();
    const names = listSlotNames(storage);
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      slotSelect.append(option);
    }
    if (preferred !== undefined && names.includes(preferred)) {
      slotSelect.value = preferred;
    } else if (names.length > 0) {
      slotSelect.value = names[0];
    } else {
      slotSelect.value = "";
    }
  }
  try {
    storage = window.localStorage;
    refreshSlotSelect();
  } catch (error) {
    errorText.textContent = error.message;
  }
  saveButton.addEventListener("click", () => {
    try {
      const saved = saveSlot(storage, slotNameInput.value, hooks.captureScenario());
      slotNameInput.value = saved;
      refreshSlotSelect(saved);
      errorText.textContent = "";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
  loadButton.addEventListener("click", () => {
    try {
      const loaded = hooks.applyScenario(loadSlot(storage, slotSelect.value));
      presetSelect.value = loaded.preset;
      setPaused(loaded.paused);
      errorText.textContent = "";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
  exportButton.addEventListener("click", () => {
    try {
      downloadScenario(document, hooks.captureScenario());
      errorText.textContent = "";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
  importButton.addEventListener("click", () => {
    importFile.click();
  });
  importFile.addEventListener("change", async () => {
    const file = importFile.files[0];
    if (file === undefined) return;
    try {
      const text = await file.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("import file is not valid JSON");
      }
      const loaded = hooks.applyScenario(data);
      presetSelect.value = loaded.preset;
      setPaused(loaded.paused);
      errorText.textContent = "";
    } catch (error) {
      errorText.textContent = error.message;
    } finally {
      importFile.value = "";
    }
  });
  replayButton.addEventListener("click", () => {
    try {
      hooks.onReplay();
      errorText.textContent = "";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
  return function update(world) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
