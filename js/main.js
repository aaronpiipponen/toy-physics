// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { fitBodiesInWorld } from "./bodies.js";
import { createCamera, panCamera, zoomCamera } from "./camera.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createPointerDrag } from "./interaction.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.floor(box.width));
  const height = Math.max(1, Math.floor(box.height));
  canvas.width = Math.max(1, Math.floor(width * ratio));
  canvas.height = Math.max(1, Math.floor(height * ratio));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

let view = sizeCanvas();
let world = createWorld(SEED, view.width, view.height);
fitBodiesInWorld(world);
let paused = false;
let activeTool = "drag";
let camera = createCamera(view.width, view.height);
const controls = mountApp(document, {
  onReset() {
    view = sizeCanvas();
    world = createWorld(SEED, view.width, view.height);
    fitBodiesInWorld(world);
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
  onToolChange(tool) {
    activeTool = tool;
  },
  onPan(direction) {
    panCamera(camera, direction);
  },
  onZoom(direction) {
    zoomCamera(camera, direction);
  },
});
createPointerDrag(canvas, () => world, () => camera, () => activeTool);

addEventListener("resize", () => {
  const previous = view;
  view = sizeCanvas();
  camera.center.x += (view.width - previous.width) / (2 * camera.zoom);
  camera.center.y += (view.height - previous.height) / (2 * camera.zoom);
  world.width = view.width;
  world.height = view.height;
  fitBodiesInWorld(world);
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
  drawWorld(ctx, world, view.width, view.height, camera);
  controls.update(world);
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
