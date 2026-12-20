// Fixed step frame loop, entry point, scenario save, load, export, import and replay, and interaction controls for the page.
import { createWorld, stepWorld, SEED, resizeWorld } from "./world.js";
import { drawWorld, drawTrails, drawCollisionShapes } from "./render.js";
import { mountApp } from "./app.js";
import { advanceClock, recordStepMs } from "./clock.js";
import { PRESETS, serializeScenario, deserializeScenario, replayScenario } from "./scenarios.js";
import { applyReplayEvents } from "./events.js";
import { createCamera, resetCamera, dispatchCameraAction, screenToWorld } from "./camera.js";
import { createPointerTools, applyPointTool, toggleGrabAt } from "./interaction.js";
import { createTrails, recordTrails, pruneTrails } from "./trails.js";
import { createKeyboardControls } from "./keyboard.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const presetSelect = document.getElementById("preset-select");
const SLOT_PREFIX = "scenario:";
const FLOOR_BAND_HEIGHT = 24;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(box.width));
  const height = Math.max(1, Math.floor(box.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return { width, height, dpr };
}

/** Return the saved slot names in sorted order without the `localStorage` key prefix. */
function listSlotNames() {
  const names = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key !== null && key.startsWith(SLOT_PREFIX)) names.push(key.slice(SLOT_PREFIX.length));
  }
  return names.sort();
}

let selectedPreset = presetSelect.value;
let viewport = sizeCanvas();
let paused = false;
let selectedTool = null;
let lastTime = null;
let world = null;
const camera = createCamera();
const pointerTools = createPointerTools(canvas, () => world, () => camera, () => viewport);
const toggles = { trails: false, collisionShapes: false, stats: true };
let trails = createTrails();
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
const FRAME_RATE_SAMPLES = 30;
const frameTimes = [];
let runPreset = selectedPreset;
let replayEvents = [];
let replayCursor = 0;

function stepAndRecord() {
  replayCursor = applyReplayEvents(world, replayEvents, replayCursor);
  const start = performance.now();
  stepWorld(world);
  recordStepMs(stepStats, performance.now() - start);
  recordTrails(trails, world);
}

function viewCentreWorld() {
  return screenToWorld(camera, { x: viewport.width / 2, y: viewport.height / 2 });
}

function rebuild() {
  viewport = sizeCanvas();
  const preset = PRESETS.find((candidate) => candidate.name === selectedPreset);
  if (preset === undefined) throw new Error(`unknown preset: ${selectedPreset}`);
  world = createWorld(SEED, viewport.width, viewport.height - FLOOR_BAND_HEIGHT);
  preset.build(world);
  trails = createTrails();
  clock.accumulator = 0;
  runPreset = selectedPreset;
  replayEvents = [];
  replayCursor = 0;
  controller.setScenarioMessage("");
}

const hooks = {
  onReset() {
    rebuild();
    resetCamera(camera);
  },
  onSelectPreset(name) {
    selectedPreset = name;
    rebuild();
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onSaveScenario(name) {
    const trimmed = name.trim();
    if (trimmed === "") {
      controller.setScenarioMessage("Enter a slot name.");
      return;
    }
    localStorage.setItem(
      SLOT_PREFIX + trimmed,
      JSON.stringify(serializeScenario(world, paused, selectedPreset)),
    );
    controller.setSlots(listSlotNames());
    controller.setScenarioMessage("");
  },
  onLoadScenario(name) {
    const stored = localStorage.getItem(SLOT_PREFIX + name);
    if (stored === null) {
      controller.setScenarioMessage(`No saved slot named "${name}".`);
      return;
    }
    try {
      applyScenario(JSON.parse(stored));
    } catch (error) {
      controller.setScenarioMessage(error.message);
    }
  },
  onExportScenario() {
    const json = JSON.stringify(serializeScenario(world, paused, selectedPreset));
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "scenario.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    controller.setScenarioMessage("Exported scenario.json.");
  },
  onImportScenario(file) {
    importFile(file);
  },
  onReplayScenario() {
    if (runPreset === null) {
      controller.setScenarioMessage("Reset the scenario before replaying.");
      return;
    }
    const appliedEvents = world.recordedEvents.map((event) => ({ ...event }));
    const pendingEvents = replayEvents.slice(replayCursor).map((event) => ({ ...event }));
    const record = { seed: world.seed, preset: runPreset, events: [...appliedEvents, ...pendingEvents] };
    viewport = sizeCanvas();
    world = replayScenario(record, viewport.width, viewport.height - FLOOR_BAND_HEIGHT, 0);
    trails = createTrails();
    replayEvents = record.events;
    replayCursor = 0;
    clock.accumulator = 0;
    controller.setScenarioMessage("");
  },
  onSelectTool(tool) {
    selectedTool = tool;
    pointerTools.setTool(selectedTool);
    controller.setSelectedTool(selectedTool);
  },
  onCameraAction(action) {
    dispatchCameraAction(camera, action, viewport);
  },
  onToggle(name, on) {
    controller.setToggle(name, on);
    toggles[name] = on;
  },
};

const controller = mountApp(document, hooks);

for (const [name, on] of Object.entries(toggles)) controller.setToggle(name, on);

createKeyboardControls(window, {
  togglePause() {
    controller.setPaused(!paused);
  },
  step() {
    stepAndRecord();
  },
  reset() {
    hooks.onReset();
  },
  grab() {
    toggleGrabAt(world, viewCentreWorld());
  },
  addBody() {
    applyPointTool(world, viewCentreWorld(), "addBody");
  },
  addCloth() {
    applyPointTool(world, viewCentreWorld(), "addCloth");
  },
  erase() {
    applyPointTool(world, viewCentreWorld(), "erase");
  },
});

/** Read the chosen JSON file and apply it through the shared scenario load path. */
async function importFile(file) {
  try {
    applyScenario(JSON.parse(await file.text()));
  } catch (error) {
    controller.setScenarioMessage(error.message);
  }
}

/**
 * Replace the live world with a validated scenario record, set the selected preset and Preset
 * selector to the record's preset and restore its paused state through the controller. A
 * validation error leaves the world, selected preset, paused state and accumulator untouched.
 */
function applyScenario(data) {
  viewport = sizeCanvas();
  const loaded = deserializeScenario(data, viewport.width, viewport.height - FLOOR_BAND_HEIGHT);
  world = loaded.world;
  trails = createTrails();
  clock.accumulator = 0;
  runPreset = null;
  replayEvents = [];
  replayCursor = 0;
  selectedPreset = loaded.preset;
  controller.setSelectedPreset(loaded.preset);
  controller.setPaused(loaded.paused);
  controller.setScenarioMessage("");
}

rebuild();
controller.setSlots(listSlotNames());

addEventListener("resize", () => {
  viewport = sizeCanvas();
  resizeWorld(world, viewport.width, viewport.height - FLOOR_BAND_HEIGHT);
});

function currentFps(time) {
  frameTimes.push(time);
  if (frameTimes.length > FRAME_RATE_SAMPLES + 1) frameTimes.shift();
  if (frameTimes.length < 2) return 0;
  const span = (frameTimes[frameTimes.length - 1] - frameTimes[0]) / 1000;
  return span > 0 ? (frameTimes.length - 1) / span : 0;
}

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  if (!paused) {
    advanceClock(clock, elapsed, () => {
      stepAndRecord();
    });
  }
  const fps = currentFps(time);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
  pruneTrails(trails, world);
  if (toggles.trails) drawTrails(ctx, trails, camera);
  drawWorld(ctx, world, viewport.width, viewport.height, camera);
  if (toggles.collisionShapes) drawCollisionShapes(ctx, world, camera);
  controller.update(world, stepStats.stepMs, fps);
}

// Some browser environments deliver no animation frames while timers run, so a timer runs the same frame when the animation frame callback stays pending past 34 milliseconds. A queue token lets exactly one of the two callbacks run each frame.
let queueToken = 0;

function queueFrame() {
  const token = ++queueToken;
  requestAnimationFrame(() => {
    if (token !== queueToken) return;
    queueToken += 1;
    frame();
    queueFrame();
  });
  setTimeout(() => {
    if (token !== queueToken) return;
    queueToken += 1;
    frame();
    queueFrame();
  }, 34);
}

queueFrame();
