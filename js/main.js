// Fixed step frame loop and entry point for the playground page.
import { createWorld, deserializeWorld, serializeWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS } from "./scenarios.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

let world;
let presetName = PRESETS[0].name;

function buildPreset(name) {
  const preset = PRESETS.find((entry) => entry.name === name);
  if (!preset) throw new Error(`Unknown preset: ${name}`);
  sizeCanvas();
  world = createWorld(SEED, canvas.width, canvas.height);
  preset.build(world);
}

buildPreset(presetName);
let paused = false;
let accumulator = 0;
const SLOT_PREFIX = "toy-physics-scenario:";

/** Replace the active world and paused state with a loaded scenario. */
function applyLoadedWorld(loadedWorld, pausedState) {
  world = loadedWorld;
  paused = pausedState;
  setPaused(pausedState);
  accumulator = 0;
}

/** Return sorted saved slot names with the storage prefix removed. */
function listSlotNames() {
  const names = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key !== null && key.startsWith(SLOT_PREFIX)) {
      names.push(key.slice(SLOT_PREFIX.length));
    }
  }
  return names.sort();
}

const { update, setPaused } = mountApp(document, {
  onPresetChange(name) {
    presetName = name;
    buildPreset(name);
  },
  onReset() {
    buildPreset(presetName);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  listSlotNames,
  onSaveSlot(name) {
    localStorage.setItem(SLOT_PREFIX + name, JSON.stringify(serializeWorld(world, paused)));
  },
  onLoadSlot(name) {
    const text = localStorage.getItem(SLOT_PREFIX + name);
    if (text === null) throw new Error(`No saved scenario named ${name}`);
    const data = JSON.parse(text);
    applyLoadedWorld(deserializeWorld(data, canvas.width, canvas.height), data.paused);
  },
  onExport() {
    const blob = new Blob([JSON.stringify(serializeWorld(world, paused), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "scenario.json";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
  async onImportFile(file) {
    const text = await file.text();
    const data = JSON.parse(text);
    applyLoadedWorld(deserializeWorld(data, canvas.width, canvas.height), data.paused);
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
});

let lastTime = null;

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
  update(world);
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
