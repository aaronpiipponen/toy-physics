// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED, resizeWorld } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createCamera, resetCamera, dispatchCameraAction } from "./camera.js";
import { createPointerTools } from "./interaction.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(box.width));
  const height = Math.max(1, Math.floor(box.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return { width, height, dpr };
}

let viewport = sizeCanvas();
let world = createWorld(SEED, viewport.width, viewport.height);
let paused = false;
let selectedTool = null;
const camera = createCamera();
const pointerTools = createPointerTools(canvas, () => world, () => camera, () => viewport);
const controller = mountApp(document, {
  onReset() {
    viewport = sizeCanvas();
    world = createWorld(SEED, viewport.width, viewport.height);
    resetCamera(camera);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onSelectTool(tool) {
    selectedTool = tool;
    pointerTools.setTool(selectedTool);
    controller.setSelectedTool(selectedTool);
  },
  onCameraAction(action) {
    dispatchCameraAction(camera, action, viewport);
  },
});

addEventListener("resize", () => {
  viewport = sizeCanvas();
  resizeWorld(world, viewport.width, viewport.height);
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
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
  drawWorld(ctx, world, viewport.width, viewport.height, camera);
  controller.update(world);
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
