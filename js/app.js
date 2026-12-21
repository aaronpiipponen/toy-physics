// HUD counters, panel controls, tools, toggles, camera buttons and keyboard controls, including preset selection, scenario slots, import, export and replay.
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

/**
 * Mount the HUD counters, panel controls, scenario error line, tools, toggles, camera buttons and
 * keyboard controls and return the update function that writes the world counters, the step-time
 * mean and the frame rate. The hooks object supplies the starting paused state as `initialPaused`
 * and the callbacks for reset, preset selection, pause, tools, camera, scenarios and replay.
 */
export function mountApp(document, hooks) {
  const tick = document.getElementById("counter-tick");
  const step = document.getElementById("counter-step");
  const fps = document.getElementById("counter-fps");
  const bodies = document.getElementById("counter-bodies");
  const particles = document.getElementById("counter-particles");
  const constraints = document.getElementById("counter-constraints");
  const readout = document.getElementById("readout");
  const pauseButton = document.getElementById("pause-button");
  const resetButton = document.getElementById("reset-button");
  const trailsButton = document.getElementById("trails-button");
  const collisionShapesButton = document.getElementById("collision-shapes-button");
  const statsButton = document.getElementById("stats-button");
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
  const toolButtons = [
    [document.getElementById("drag-button"), "drag"],
    [document.getElementById("add-body-button"), "addBody"],
    [document.getElementById("add-cloth-button"), "addCloth"],
    [document.getElementById("erase-button"), "erase"],
  ];
  const panButtons = [
    [document.getElementById("pan-left-button"), -1, 0],
    [document.getElementById("pan-right-button"), 1, 0],
    [document.getElementById("pan-up-button"), 0, -1],
    [document.getElementById("pan-down-button"), 0, 1],
  ];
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
  let paused = hooks.initialPaused;
  pauseButton.textContent = paused ? "Play" : "Pause";
  pauseButton.setAttribute("aria-pressed", String(paused));
  let trailsOn = false;
  let collisionShapesOn = false;
  let statsOn = true;
  let selectedTool = null;
  for (const [button, tool] of toolButtons) {
    button.addEventListener("click", () => {
      selectedTool = selectedTool === tool ? null : tool;
      for (const [otherButton, otherTool] of toolButtons) {
        otherButton.setAttribute("aria-pressed", String(selectedTool === otherTool));
      }
      hooks.onSelectTool(selectedTool);
    });
  }
  for (const [button, horizontalSteps, verticalSteps] of panButtons) {
    button.addEventListener("click", () => {
      hooks.onPan(horizontalSteps, verticalSteps);
    });
  }
  document.getElementById("zoom-in-button").addEventListener("click", () => {
    hooks.onZoom(1);
  });
  document.getElementById("zoom-out-button").addEventListener("click", () => {
    hooks.onZoom(-1);
  });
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
  trailsButton.setAttribute("aria-pressed", String(trailsOn));
  collisionShapesButton.setAttribute("aria-pressed", String(collisionShapesOn));
  statsButton.setAttribute("aria-pressed", String(statsOn));
  trailsButton.addEventListener("click", () => {
    trailsOn = !trailsOn;
    trailsButton.setAttribute("aria-pressed", String(trailsOn));
    hooks.onToggleTrails(trailsOn);
  });
  collisionShapesButton.addEventListener("click", () => {
    collisionShapesOn = !collisionShapesOn;
    collisionShapesButton.setAttribute("aria-pressed", String(collisionShapesOn));
    hooks.onToggleCollisionShapes(collisionShapesOn);
  });
  statsButton.addEventListener("click", () => {
    statsOn = !statsOn;
    statsButton.setAttribute("aria-pressed", String(statsOn));
    readout.hidden = !statsOn;
  });
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "p") {
      setPaused(!paused);
      event.preventDefault();
    } else if (key === ".") {
      hooks.onStep();
      event.preventDefault();
    } else if (key === "r") {
      hooks.onReset();
      event.preventDefault();
    }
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
  return function update(world, stepMs, frameRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(frameRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  };
}
