// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, SEED, resizeWorld } from "./world.js";
import { advanceClock, recordStepMs } from "./clock.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
// The floor sits 24 px above the canvas bottom edge so resting circles and the floor line stay visible.
const FLOOR_MARGIN = 24;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
let world = createWorld(SEED, canvas.width, canvas.height - FLOOR_MARGIN);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = reducedMotion;
const update = mountApp(document, {
  initialPaused: reducedMotion,
  onReset() {
    sizeCanvas();
    world = createWorld(SEED, canvas.width, canvas.height - FLOOR_MARGIN);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  resizeWorld(world, canvas.width, canvas.height - FLOOR_MARGIN);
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
  drawWorld(ctx, world, canvas.width, canvas.height);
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
