// Fixed step frame loop, preset and slot wiring, camera and pointer tools, and entry point for the playground page.
import { createWorld, deserializeWorld, resizeWorld, serializeWorld, stepWorld, SEED } from "./world.js";
import { createTrails, drawWorld, recordTrails } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS, replayScenario } from "./scenarios.js";
import { advanceClock, recordStepMs } from "./clock.js";
import { createCamera, createPointerTools, panCamera, screenToWorld, zoomCamera } from "./interaction.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

let box = { width: 1, height: 1 };

function sizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  box = { width: rect.width, height: rect.height };
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(box.width * pixelRatio));
  canvas.height = Math.max(1, Math.floor(box.height * pixelRatio));
  return box;
}

let world;
let presetName = PRESETS[0].name;
let replayBase = null;
const camera = createCamera();
const view = { trailsOn: false, shapesOn: false, trails: createTrails() };
const pointerTools = createPointerTools(canvas, () => world, () => camera);

function buildPreset(name) {
  const preset = PRESETS.find((entry) => entry.name === name);
  if (!preset) throw new Error(`Unknown preset: ${name}`);
  pointerTools.cancelDrag();
  sizeCanvas();
  const width = box.width;
  const height = box.height;
  world = createWorld(SEED, width, height);
  preset.build(world);
  world.recordedEvents.length = 0;
  view.trails = createTrails();
  replayBase = { seed: SEED, preset: name, width, height };
}

buildPreset(presetName);
const startsPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = startsPaused;
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
const SLOT_PREFIX = "toy-physics-scenario:";

/** Return the saved scenario shape for the active world with the selected preset name. */
function serializeActive() {
  return { ...serializeWorld(world, paused), preset: presetName };
}

/** Replace the active world and paused state with a loaded scenario. */
function applyLoadedWorld(loadedWorld, pausedState, data) {
  pointerTools.cancelDrag();
  view.trails = createTrails();
  world = loadedWorld;
  replayBase = null;
  paused = pausedState;
  setPaused(pausedState);
  if (PRESETS.some((entry) => entry.name === data.preset)) {
    presetName = data.preset;
    setPreset(data.preset);
  }
  clock.accumulator = 0;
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

const { update, setPaused, setPreset } = mountApp(document, {
  initialPaused: startsPaused,
  onPresetChange(name) {
    buildPreset(name);
    presetName = name;
  },
  onReset() {
    buildPreset(presetName);
  },
  onReplay() {
    if (replayBase === null) {
      throw new Error("Replay needs a preset build. Reset or choose a preset first.");
    }
    world = replayScenario({ ...replayBase, events: world.recordedEvents }, world.tick);
    clock.accumulator = 0;
  },
  onToggleView(name, on) {
    if (name === "trails") view.trailsOn = on;
    else if (name === "shapes") view.shapesOn = on;
  },
  onStepOnce() {
    if (!paused) return;
    stepWorld(world);
    recordTrails(view.trails, world);
  },
  onActivateTool() {
    pointerTools.activate(screenToWorld(camera, { x: box.width / 2, y: box.height / 2 }));
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onSelectTool(tool) {
    pointerTools.setTool(tool);
  },
  listSlotNames,
  onSaveSlot(name) {
    localStorage.setItem(SLOT_PREFIX + name, JSON.stringify(serializeActive()));
  },
  onLoadSlot(name) {
    const text = localStorage.getItem(SLOT_PREFIX + name);
    if (text === null) throw new Error(`No saved scenario named ${name}`);
    const data = JSON.parse(text);
    applyLoadedWorld(deserializeWorld(data, box.width, box.height), data.paused, data);
  },
  onExport() {
    const blob = new Blob([JSON.stringify(serializeActive(), null, 2)], {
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
    applyLoadedWorld(deserializeWorld(data, box.width, box.height), data.paused, data);
  },
});


// Camera buttons pan and zoom the view. Pan and zoom are view state and never clear a replay base.
document.getElementById("pan-left-button").addEventListener("click", () => panCamera(camera, -48, 0));
document.getElementById("pan-right-button").addEventListener("click", () => panCamera(camera, 48, 0));
document.getElementById("pan-up-button").addEventListener("click", () => panCamera(camera, 0, -48));
document.getElementById("pan-down-button").addEventListener("click", () => panCamera(camera, 0, 48));
document.getElementById("zoom-in-button").addEventListener("click", () => {
  zoomCamera(camera, 1.25, { x: box.width / 2, y: box.height / 2 });
});
document.getElementById("zoom-out-button").addEventListener("click", () => {
  zoomCamera(camera, 0.8, { x: box.width / 2, y: box.height / 2 });
});

addEventListener("resize", () => {
  const previousWidth = world.width;
  const previousHeight = world.height;
  sizeCanvas();
  const sizeChanged = box.width !== previousWidth || box.height !== previousHeight;
  if (sizeChanged) replayBase = null;
  resizeWorld(world, box.width, box.height);
  if (sizeChanged) view.trails = createTrails();
});

let lastTime = null;
const frameIntervals = [];

function frameRate() {
  if (frameIntervals.length === 0) return 0;
  let total = 0;
  for (const interval of frameIntervals) total += interval;
  return 1000 / (total / frameIntervals.length);
}

function frame() {
  const time = performance.now();
  if (lastTime !== null && time > lastTime) {
    frameIntervals.push(time - lastTime);
    if (frameIntervals.length > 60) frameIntervals.shift();
  }
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  if (!paused) {
    let stepped = false;
    advanceClock(clock, elapsed, () => {
      const stepStart = performance.now();
      stepWorld(world);
      recordStepMs(stepStats, performance.now() - stepStart);
      stepped = true;
    });
    if (stepped) recordTrails(view.trails, world);
  }
  const pixelRatio = window.devicePixelRatio || 1;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWorld(ctx, world, box.width, box.height, camera, view);
  update(world, stepStats.stepMs, frameRate());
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
