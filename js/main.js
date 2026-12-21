// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, SEED, resizeWorld } from "./world.js";
import { advanceClock, recordStepMs } from "./clock.js";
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
import { createCamera, panCamera, zoomCamera, viewCenter } from "./camera.js";
import { createPointerTools } from "./interaction.js";
import { recordEvent } from "./events.js";

/** Blank canvas strip in CSS pixels below the world floor, so settled bodies and the floor line stay visible. */
const FLOOR_MARGIN = 24;

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

/**
 * Size the canvas backing store to the CSS box times the device pixel ratio and return the
 * viewport `{ width, height, dpr }` in CSS pixels and device pixel ratio.
 */
function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.floor(box.width));
  const height = Math.max(1, Math.floor(box.height));
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return { width, height, dpr };
}

let viewport = sizeCanvas();
let selectedPreset = PRESETS[0].name;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = reducedMotion;
let runPreset = selectedPreset;
let camera = createCamera();
const display = { trails: false, collisionShapes: false, keyboardPoint: null };

function playfieldHeight() {
  return Math.max(1, viewport.height - FLOOR_MARGIN);
}

function buildPresetWorld() {
  const world = createWorld(SEED, viewport.width, playfieldHeight());
  findPreset(selectedPreset).build(world);
  resizeWorld(world, viewport.width, playfieldHeight());
  return world;
}

let world = buildPresetWorld();
const pointerTools = createPointerTools(canvas, () => world, () => camera);
const update = mountApp(document, {
  initialPaused: reducedMotion,
  onReset() {
    viewport = sizeCanvas();
    world = buildPresetWorld();
    runPreset = selectedPreset;
    camera = createCamera();
  },
  onSelectPreset(name) {
    selectedPreset = name;
    viewport = sizeCanvas();
    world = buildPresetWorld();
    runPreset = selectedPreset;
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onSelectTool(tool) {
    pointerTools.setTool(tool);
    if (tool === "addBody") {
      recordEvent(world, { type: "addBody", point: viewCenter(camera, viewport.width, viewport.height) });
    }
  },
  onPan(horizontalSteps, verticalSteps) {
    panCamera(camera, horizontalSteps, verticalSteps);
  },
  onZoom(steps) {
    zoomCamera(camera, steps, viewport.width, viewport.height);
  },
  onStep() {
    stepWorld(world);
  },
  onToggleTrails(nextTrails) {
    display.trails = nextTrails;
  },
  onToggleCollisionShapes(nextShapes) {
    display.collisionShapes = nextShapes;
  },
  captureScenario() {
    return serializeScenario(world, paused, selectedPreset);
  },
  applyScenario(data) {
    const loaded = deserializeScenario(data);
    viewport = sizeCanvas();
    world = loaded.world;
    world.width = viewport.width;
    world.height = playfieldHeight();
    selectedPreset = loaded.preset;
    runPreset = null;
    return { paused: loaded.paused, preset: loaded.preset };
  },
  onReplay() {
    if (runPreset === null) throw new Error("Reset is needed before replay");
    const targetTick = world.tick;
    viewport = sizeCanvas();
    const record = createReplayRecord(world, runPreset);
    world = replayWorld(record, viewport.width, playfieldHeight(), targetTick);
  },
});

addEventListener("resize", () => {
  viewport = sizeCanvas();
  resizeWorld(world, viewport.width, playfieldHeight());
});

let lastTime = null;
let fps = 0;
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
// Share of each new frame-rate sample applied to the displayed rate, so one delayed frame changes the readout slightly.
const FRAME_RATE_SMOOTHING = 0.1;

function frame() {
  const time = performance.now();
  const rawSeconds = lastTime === null ? 0 : (time - lastTime) / 1000;
  lastTime = time;
  if (rawSeconds > 0) {
    const rate = 1 / rawSeconds;
    fps = fps === 0 ? rate : fps + (rate - fps) * FRAME_RATE_SMOOTHING;
  }
  const elapsed = Math.min(0.25, rawSeconds);
  if (!paused) {
    advanceClock(clock, elapsed, () => {
      const start = performance.now();
      stepWorld(world);
      recordStepMs(stepStats, performance.now() - start);
    });
  }
  display.keyboardPoint = pointerTools.getKeyboardPoint();
  drawWorld(ctx, world, viewport, camera, display);
  update(world, stepStats.stepMs, fps);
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
