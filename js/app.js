// HUD counters, preset and scenario controls, the Pause and Reset buttons, the tool, camera and display toggle buttons, and the keyboard controls. An on toggle or a selected tool carries aria-pressed="true".
import { ZOOM_FACTOR } from "./interaction.js";

/** Mount the HUD and buttons and return the world counter update function. The update function takes the world, the step time mean in milliseconds and the frame rate. The pause state starts paused when `hooks.startPaused` is true. */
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
  const slotName = document.getElementById("slot-name");
  const saveButton = document.getElementById("save-button");
  const loadButton = document.getElementById("load-button");
  const exportButton = document.getElementById("export-button");
  const importFile = document.getElementById("import-file");
  const replayButton = document.getElementById("replay-button");
  const scenarioStatus = document.getElementById("scenario-status");
  const toolButtons = [
    ["drag", document.getElementById("drag-button")],
    ["addBody", document.getElementById("add-body-button")],
    ["addCloth", document.getElementById("add-cloth-button")],
    ["erase", document.getElementById("erase-button")],
  ];
  let paused = hooks.startPaused === true;
  let selectedTool = null;
  let showTrails = false;
  let showShapes = false;
  let showStats = true;
  for (const [tool, button] of toolButtons) {
    button.addEventListener("click", () => {
      selectedTool = selectedTool === tool ? null : tool;
      for (const [candidate, candidateButton] of toolButtons) {
        candidateButton.setAttribute("aria-pressed", String(selectedTool === candidate));
      }
      hooks.onSelectTool(selectedTool);
    });
  }
  document.getElementById("pan-left-button").addEventListener("click", () => hooks.onPanCamera(-48, 0));
  document.getElementById("pan-right-button").addEventListener("click", () => hooks.onPanCamera(48, 0));
  document.getElementById("pan-up-button").addEventListener("click", () => hooks.onPanCamera(0, -48));
  document.getElementById("pan-down-button").addEventListener("click", () => hooks.onPanCamera(0, 48));
  document.getElementById("zoom-in-button").addEventListener("click", () => hooks.onZoomCamera(ZOOM_FACTOR));
  document.getElementById("zoom-out-button").addEventListener("click", () => hooks.onZoomCamera(1 / ZOOM_FACTOR));
  document.getElementById("reset-view-button").addEventListener("click", () => hooks.onResetCamera());
  function showStatus(message) {
    scenarioStatus.textContent = message;
  }
  function update(world, stepMs, frameRate) {
    tick.textContent = String(world.tick);
    step.textContent = stepMs.toFixed(2);
    fps.textContent = String(Math.round(frameRate));
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
  }
  update.setPaused = (next) => {
    paused = next;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    hooks.onTogglePause(next);
  };
  function togglePause() {
    update.setPaused(!paused);
  }
  pauseButton.addEventListener("click", togglePause);
  document.getElementById("trails-button").addEventListener("click", (event) => {
    showTrails = !showTrails;
    event.currentTarget.setAttribute("aria-pressed", String(showTrails));
    hooks.onToggleTrails(showTrails);
  });
  document.getElementById("shapes-button").addEventListener("click", (event) => {
    showShapes = !showShapes;
    event.currentTarget.setAttribute("aria-pressed", String(showShapes));
    hooks.onToggleShapes(showShapes);
  });
  document.getElementById("stats-button").addEventListener("click", (event) => {
    showStats = !showStats;
    event.currentTarget.setAttribute("aria-pressed", String(showStats));
    document.querySelector("section.readout").style.display = showStats ? "" : "none";
  });
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.code === "Space") { togglePause(); event.preventDefault(); }
    else if (event.code === "KeyP") togglePause();
    else if (event.code === "KeyS") hooks.onSingleStep();
    else if (event.code === "KeyR") hooks.onReset();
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
  pauseButton.textContent = paused ? "Play" : "Pause";
  pauseButton.setAttribute("aria-pressed", String(paused));
  return update;
}
