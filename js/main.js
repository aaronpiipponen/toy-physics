// Fixed step frame loop, performance readout and entry point for the playground page.
import { createWorld, stepWorld, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createCamera, resetCamera } from "./camera.js";
import { keepBodiesInWorld } from "./bodies.js";
import { DEFAULT_PRESET } from "./scenarios.js";
import {
  exportScenarioJson,
  importScenarioJson,
  listSaveSlots,
  loadNamedScenario,
  saveNamedScenario,
} from "./persistence.js";
import { createReplayRecord, replayWorld } from "./replay.js";
import { advanceClock, createClock, resetClock } from "./clock.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

/** Return the number of recent steps averaged for the step-time readout. */
const STEP_WINDOW = 60;

/** Return the number of recent frames averaged for the frame-rate readout. */
const FRAME_WINDOW = 60;

let cssWidth = 1;
let cssHeight = 1;
let pixelRatio = 1;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  cssWidth = Math.max(1, Math.floor(box.width));
  cssHeight = Math.max(1, Math.floor(box.height));
  pixelRatio = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.floor(cssWidth * pixelRatio));
  canvas.height = Math.max(1, Math.floor(cssHeight * pixelRatio));
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

sizeCanvas();
const camera = createCamera();
const clock = createClock();
let view = { trails: false, shapes: false, stats: true };
let selectedPreset = DEFAULT_PRESET;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = reducedMotion;
let replayValid = true;
let world = createWorld(SEED, cssWidth, cssHeight, selectedPreset);
world.paused = paused;

const stepDurations = [];
let stepDurationSum = 0;
let stepMean = 0;
const frameStamps = [];
let frameRate = 0;

function runStep() {
  const start = performance.now();
  stepWorld(world);
  const duration = performance.now() - start;
  stepDurations.push(duration);
  stepDurationSum += duration;
  if (stepDurations.length > STEP_WINDOW) stepDurationSum -= stepDurations.shift();
  stepMean = stepDurationSum / stepDurations.length;
}

function rebuildPreset(preset = selectedPreset) {
  sizeCanvas();
  resetCamera(camera);
  world = createWorld(SEED, cssWidth, cssHeight, preset);
  world.paused = paused;
  resetClock(clock);
  replayValid = true;
}

function replaceLoadedWorld(loaded) {
  world = loaded;
  paused = loaded.paused === true;
  update.syncPaused(paused);
  resetCamera(camera);
  resetClock(clock);
  replayValid = false;
}

const update = mountApp(document, {
  camera,
  initialPaused: paused,
  getWorld() {
    return world;
  },
  onReset() {
    rebuildPreset();
  },
  onPresetChange(preset) {
    selectedPreset = preset;
    rebuildPreset(preset);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
    world.paused = paused;
    resetClock(clock);
  },
  onStep() {
    resetClock(clock);
    runStep();
  },
  onViewChange(nextView) {
    view = nextView;
  },
  onReplay() {
    if (!replayValid) {
      throw new Error("No replay record exists for a loaded scenario until the next Reset.");
    }
    const record = createReplayRecord(world, selectedPreset);
    const targetTick = world.tick;
    const replayed = replayWorld(record, targetTick, cssWidth, cssHeight);
    replayed.paused = paused;
    replayed.recordedEvents = record.events;
    world = replayed;
    resetClock(clock);
    return `Replayed ${record.events.length} events to tick ${targetTick}.`;
  },
  onSave(name) {
    world.paused = paused;
    return saveNamedScenario(window.localStorage, name, world);
  },
  onLoadSlot(name) {
    const loaded = loadNamedScenario(window.localStorage, name);
    replaceLoadedWorld(loaded);
    return name;
  },
  onExport() {
    world.paused = paused;
    return exportScenarioJson(world);
  },
  onImportText(text) {
    const loaded = importScenarioJson(text);
    replaceLoadedWorld(loaded);
    return loaded;
  },
  listSlots() {
    return listSaveSlots(window.localStorage);
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = cssWidth;
  world.height = cssHeight;
  keepBodiesInWorld(world);
});

let lastTime = null;

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = (time - lastTime) / 1000;
  lastTime = time;
  if (!paused) advanceClock(clock, elapsed, runStep);

  frameStamps.push(time);
  if (frameStamps.length > FRAME_WINDOW) frameStamps.shift();
  if (frameStamps.length >= 2) {
    const span = (frameStamps[frameStamps.length - 1] - frameStamps[0]) / 1000;
    frameRate = span > 0 ? (frameStamps.length - 1) / span : 0;
  }

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWorld(ctx, world, cssWidth, cssHeight, {
    camera,
    trails: view.trails,
    shapes: view.shapes,
  });
  update(world, { fps: frameRate, stepMs: stepMean });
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
