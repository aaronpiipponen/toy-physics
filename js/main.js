// Fixed step frame loop and entry point for the playground page.
import { clampBodiesInside, clearTrails, createWorld, stepWorld, worldHeightForView, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { advanceClock, recordStepMs } from "./clock.js";
import { mountApp } from "./app.js";
import { PRESETS, saveScenario, loadScenario, parseScenario, exportText, replayScenario } from "./scenarios.js";
import {
  clampCamera,
  createCamera,
  createKeyboardTools,
  createPointerTools,
  panCamera,
  screenToWorld,
  zoomCamera,
} from "./interaction.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

let viewWidth = 1;
let viewHeight = 1;
let pixelRatio = 1;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  pixelRatio = window.devicePixelRatio || 1;
  viewWidth = Math.max(1, Math.floor(box.width));
  viewHeight = Math.max(1, Math.floor(box.height));
  canvas.width = Math.max(1, Math.round(box.width * pixelRatio));
  canvas.height = Math.max(1, Math.round(box.height * pixelRatio));
  return { width: viewWidth, height: viewHeight, pixelRatio };
}

sizeCanvas();
let selectedPreset = PRESETS[0];
let replayBase = null;
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
let frameRate = 0;
let world;

const camera = createCamera();

function buildSelectedPreset() {
  sizeCanvas();
  world = createWorld(SEED, viewWidth, worldHeightForView(viewHeight));
  selectedPreset.build(world);
  replayBase = { seed: SEED, preset: selectedPreset.name, width: world.width, height: world.height };
  clock.accumulator = 0;
  camera.x = 0;
  camera.y = 0;
  camera.zoom = 1;
}

buildSelectedPreset();
const startPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = startPaused;
let showTrails = false;
let showShapes = false;
const tools = createPointerTools(canvas, () => world, (point) => screenToWorld(camera, point));
const keyboard = createKeyboardTools(() => world);
window.addEventListener("keydown", (event) => {
  if (keyboard.handleKeyDown(event)) event.preventDefault();
});
window.addEventListener("keyup", (event) => {
  if (keyboard.handleKeyUp(event)) event.preventDefault();
});
const update = mountApp(document, {
  startPaused,
  onSelectTool(tool) {
    tools.setTool(tool);
  },
  onPanCamera(dx, dy) {
    panCamera(camera, dx, dy);
    clampCamera(camera, viewWidth, viewHeight, world.width, world.height);
  },
  onZoomCamera(factor) {
    zoomCamera(camera, factor, viewWidth, viewHeight);
    clampCamera(camera, viewWidth, viewHeight, world.width, world.height);
  },
  onResetCamera() {
    camera.x = 0;
    camera.y = 0;
    camera.zoom = 1;
  },
  onReset() {
    buildSelectedPreset();
    update.setPaused(false);
  },
  onPresetChange(name) {
    const preset = PRESETS.find((candidate) => candidate.name === name);
    if (!preset) throw new Error(`unknown preset "${name}"`);
    selectedPreset = preset;
    buildSelectedPreset();
    update.setPaused(false);
  },
  onSaveScenario(name) {
    saveScenario(localStorage, name, world, paused);
  },
  onLoadScenario(name) {
    const { world: loadedWorld } = loadScenario(localStorage, name);
    world = loadedWorld;
    replayBase = null;
    clock.accumulator = 0;
    update.setPaused(true);
  },
  onExportScenario() {
    return { text: exportText(world, paused), filename: "scenario.json" };
  },
  async onImportScenario(text) {
    const { world: loadedWorld } = parseScenario(text);
    world = loadedWorld;
    replayBase = null;
    clock.accumulator = 0;
    update.setPaused(true);
  },
  onReplayScenario() {
    if (replayBase === null) throw new Error("reset a preset before replay");
    const record = {
      seed: replayBase.seed,
      preset: replayBase.preset,
      events: world.recordedEvents.map((event) => ({ ...event })),
      tick: world.tick,
    };
    const replayed = replayScenario(record, replayBase.width, replayBase.height);
    replayed.recordedEvents = record.events.map((event) => ({ ...event }));
    world = replayed;
    clock.accumulator = 0;
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onToggleTrails(on) {
    showTrails = on;
    clearTrails(world);
  },
  onToggleShapes(on) {
    showShapes = on;
  },
  onSingleStep() {
    if (paused) stepWorld(world);
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = viewWidth;
  world.height = worldHeightForView(viewHeight);
  clampBodiesInside(world);
  clampCamera(camera, viewWidth, viewHeight, world.width, world.height);
});

let lastTime = null;

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const deltaSeconds = (time - lastTime) / 1000;
  if (deltaSeconds > 0) frameRate = 1 / deltaSeconds;
  const elapsed = Math.min(0.25, deltaSeconds);
  lastTime = time;
  if (!paused) {
    advanceClock(clock, elapsed, () => {
      const stepStart = performance.now();
      stepWorld(world);
      recordStepMs(stepStats, performance.now() - stepStart);
    });
  }
  drawWorld(ctx, world, viewWidth, viewHeight, camera, pixelRatio, showTrails, showShapes, keyboard.getCursor());
  update(world, stepStats.stepMs, frameRate);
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
