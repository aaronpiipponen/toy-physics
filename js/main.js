// Fixed step frame loop, entry point and scenario save, load, export, import and replay for the page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS, serializeScenario, deserializeScenario, replayScenario } from "./scenarios.js";
import { applyReplayEvents } from "./events.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const presetSelect = document.getElementById("preset-select");
const SLOT_PREFIX = "scenario:";

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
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
let paused = false;
let lastTime = null;
let accumulator = 0;
let runPreset = selectedPreset;
let replayEvents = [];
let replayCursor = 0;

function rebuild() {
  sizeCanvas();
  const preset = PRESETS.find((candidate) => candidate.name === selectedPreset);
  if (preset === undefined) throw new Error(`unknown preset: ${selectedPreset}`);
  world = createWorld(SEED, canvas.width, canvas.height);
  preset.build(world);
  accumulator = 0;
  runPreset = selectedPreset;
  replayEvents = [];
  replayCursor = 0;
  controller.setScenarioMessage("");
}

let world = null;
const controller = mountApp(document, {
  onReset() {
    rebuild();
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
    sizeCanvas();
    world = replayScenario(record, canvas.width, canvas.height, 0);
    replayEvents = record.events;
    replayCursor = 0;
    accumulator = 0;
    controller.setScenarioMessage("");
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
  sizeCanvas();
  const loaded = deserializeScenario(data, canvas.width, canvas.height);
  world = loaded.world;
  accumulator = 0;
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
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
});

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  if (!paused) {
    accumulator += elapsed;
    let ticks = 0;
    while (accumulator >= FIXED_DT && ticks < 5) {
      replayCursor = applyReplayEvents(world, replayEvents, replayCursor);
      stepWorld(world);
      accumulator -= FIXED_DT;
      ticks += 1;
    }
    if (accumulator >= FIXED_DT) accumulator = 0;
  }
  drawWorld(ctx, world, canvas.width, canvas.height);
  controller.update(world);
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
