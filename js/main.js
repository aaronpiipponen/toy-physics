// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { advanceClock, recordStepMs } from "./clock.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
let world = createWorld(SEED, canvas.width, canvas.height);
const startPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = startPaused;
const update = mountApp(document, {
  startPaused,
  onReset() {
    sizeCanvas();
    world = createWorld(SEED, canvas.width, canvas.height);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
});

let lastTime = null;
const clock = { accumulator: 0 };
const stepStats = { stepMs: 0, samples: [] };
let frameRate = 0;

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
  drawWorld(ctx, world, canvas.width, canvas.height);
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
