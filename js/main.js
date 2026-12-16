// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createCamera, resetCamera } from "./camera.js";
import { keepBodiesInWorld } from "./bodies.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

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
let view = { trails: false, shapes: false, stats: true };
let world = createWorld(SEED, cssWidth, cssHeight);
let paused = false;
let accumulator = 0;

function rebuildWorld() {
  sizeCanvas();
  resetCamera(camera);
  world = createWorld(SEED, cssWidth, cssHeight);
  accumulator = 0;
}

const update = mountApp(document, {
  camera,
  getWorld() {
    return world;
  },
  onReset() {
    rebuildWorld();
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
    accumulator = 0;
  },
  onStep() {
    stepWorld(world);
  },
  onViewChange(nextView) {
    view = nextView;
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
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWorld(ctx, world, cssWidth, cssHeight, {
    camera,
    trails: view.trails,
    shapes: view.shapes,
  });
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
