// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import {
  PRESETS,
  findPreset,
  serializeScenario,
  deserializeScenario,
  createReplayRecord,
  replayWorld,
} from "./scenarios.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
// Height in pixels between the floor line and the bottom of the canvas.
const FLOOR_MARGIN = 24;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

function playfieldHeight() {
  return Math.max(1, canvas.height - FLOOR_MARGIN);
}

sizeCanvas();
let selectedPreset = PRESETS[0].name;
let paused = false;
let runPreset = selectedPreset;

function buildPresetWorld() {
  const world = createWorld(SEED, canvas.width, playfieldHeight());
  findPreset(selectedPreset).build(world);
  return world;
}

let world = buildPresetWorld();
const update = mountApp(document, {
  onReset() {
    sizeCanvas();
    world = buildPresetWorld();
    runPreset = selectedPreset;
  },
  onSelectPreset(name) {
    selectedPreset = name;
    sizeCanvas();
    world = buildPresetWorld();
    runPreset = selectedPreset;
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  captureScenario() {
    return serializeScenario(world, paused, selectedPreset);
  },
  applyScenario(data) {
    const loaded = deserializeScenario(data);
    sizeCanvas();
    world = loaded.world;
    world.width = canvas.width;
    world.height = playfieldHeight();
    selectedPreset = loaded.preset;
    runPreset = null;
    return { paused: loaded.paused, preset: loaded.preset };
  },
  onReplay() {
    if (runPreset === null) throw new Error("Reset is needed before replay");
    const targetTick = world.tick;
    sizeCanvas();
    const record = createReplayRecord(world, runPreset);
    world = replayWorld(record, canvas.width, playfieldHeight(), targetTick);
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = playfieldHeight();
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
