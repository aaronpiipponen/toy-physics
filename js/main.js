// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, resizeWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createPointerTools } from "./interaction.js";
import { createCamera, panCamera, zoomCamera, PAN_STEP, ZOOM_FACTOR } from "./camera.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
let viewWidth = 1;
let viewHeight = 1;
let pixelRatio = 1;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  viewWidth = Math.max(1, box.width);
  viewHeight = Math.max(1, box.height);
  pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(viewWidth * pixelRatio);
  canvas.height = Math.round(viewHeight * pixelRatio);
}

sizeCanvas();
let world = createWorld(SEED, viewWidth, viewHeight);
let paused = false;
const camera = createCamera();
const pointerTools = createPointerTools(canvas, () => world, camera);
const update = mountApp(document, {
  onReset() {
    sizeCanvas();
    world = createWorld(SEED, viewWidth, viewHeight);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onSelectTool(toolId) {
    pointerTools.setTool(toolId);
  },
  onCameraControl(action) {
    switch (action) {
      case "panLeft":
        panCamera(camera, -PAN_STEP, 0);
        return;
      case "panRight":
        panCamera(camera, PAN_STEP, 0);
        return;
      case "panUp":
        panCamera(camera, 0, -PAN_STEP);
        return;
      case "panDown":
        panCamera(camera, 0, PAN_STEP);
        return;
      case "zoomIn":
        zoomCamera(camera, ZOOM_FACTOR, { x: viewWidth / 2, y: viewHeight / 2 });
        return;
      case "zoomOut":
        zoomCamera(camera, 1 / ZOOM_FACTOR, { x: viewWidth / 2, y: viewHeight / 2 });
        return;
      default:
        throw new Error(`unknown camera control: ${action}`);
    }
  },
});

addEventListener("resize", () => {
  sizeCanvas();
  resizeWorld(world, viewWidth, viewHeight);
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
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWorld(ctx, world, viewWidth, viewHeight, camera);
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
