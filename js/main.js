// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS, serializeScenario, deserializeScenario, saveSlot, loadSlot, replayRecord } from "./scenarios.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
const presetSelect = document.getElementById("preset-select");
function buildPreset(name) {
  const preset = PRESETS.find((entry) => entry.name === name);
  if (!preset) throw new Error(`unknown preset: ${name}`);
  return preset.build(createWorld(SEED, canvas.width, canvas.height));
}
let selectedPreset = presetSelect.value;
let world = buildPreset(selectedPreset);
let paused = false;
let presetBase = selectedPreset;
const controls = mountApp(document, {
  onReset() {
    sizeCanvas();
    world = buildPreset(selectedPreset);
    presetBase = selectedPreset;
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onPresetChange(name) {
    selectedPreset = name;
    sizeCanvas();
    world = buildPreset(selectedPreset);
    presetBase = selectedPreset;
  },
  onSave(name) {
    saveSlot(name, world, paused);
  },
  onLoad(name) {
    applyScenario(loadSlot(name, canvas.width, canvas.height));
  },
  onExport() {
    exportScenario();
  },
  onImport(file) {
    return importScenario(file);
  },
  onReplay() {
    replayScenario();
  },
});

function applyScenario(scenario) {
  world = scenario.world;
  paused = scenario.paused;
  controls.setPaused(paused);
  presetBase = null;
}

function replayScenario() {
  if (presetBase === null) throw new Error("replay needs a Reset first");
  const record = { seed: world.seed, preset: presetBase, events: world.recordedEvents };
  world = replayRecord(record, world.tick, canvas.width, canvas.height);
}

function exportScenario() {
  const text = JSON.stringify(serializeScenario(world, paused), null, 2);
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "scenario.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function importScenario(file) {
  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("import file is not valid JSON");
  }
  applyScenario(deserializeScenario(data, canvas.width, canvas.height));
}

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
});

let lastTime = null;
let accumulator = 0;

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  if (!paused) {
    accumulator += elapsed;
    let ticks = 0;
    while (accumulator >= FIXED_DT && ticks < 5) {
      stepWorld(world);
      accumulator -= FIXED_DT;
      ticks += 1;
    }
    if (accumulator >= FIXED_DT) accumulator = 0;
  }
  drawWorld(ctx, world, canvas.width, canvas.height);
  controls.update(world);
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
