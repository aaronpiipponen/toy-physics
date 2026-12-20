// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { advanceClock, recordStepMs } from "./clock.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const FLOOR_BAND_HEIGHT = 24;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
let world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);
let paused = false;
const controller = mountApp(document, {
  onReset() {
    sizeCanvas();
    world = createWorld(SEED, canvas.width, canvas.height - FLOOR_BAND_HEIGHT);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height - FLOOR_BAND_HEIGHT;
});

let lastTime = null;
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
const FRAME_RATE_SAMPLES = 30;
const frameTimes = [];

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
      const start = performance.now();
      stepWorld(world);
      recordStepMs(stepStats, performance.now() - start);
    });
  }
  const fps = currentFps(time);
  drawWorld(ctx, world, canvas.width, canvas.height);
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
