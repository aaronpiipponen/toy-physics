// Fixed step frame loop and entry point for the playground page.
import { createWorld, resizeWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { createTrails, drawWorld, recordTrails } from "./render.js";
import { mountApp } from "./app.js";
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

sizeCanvas();
let world = createWorld(SEED, box.width, box.height);
let paused = false;
const camera = createCamera();
const view = { trailsOn: false, shapesOn: false, trails: createTrails() };
const pointerTools = createPointerTools(canvas, () => world, () => camera);
let accumulator = 0;
const update = mountApp(document, {
  onReset() {
    pointerTools.cancelDrag();
    sizeCanvas();
    world = createWorld(SEED, box.width, box.height);
    view.trails = createTrails();
    accumulator = 0;
    const reset = createCamera();
    camera.scale = reset.scale;
    camera.x = reset.x;
    camera.y = reset.y;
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
});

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
  resizeWorld(world, box.width, box.height);
  if (box.width !== previousWidth || box.height !== previousHeight) view.trails = createTrails();
});

let lastTime = null;

function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  let stepped = false;
  if (!paused) {
    accumulator += elapsed;
    let ticks = 0;
    while (accumulator >= FIXED_DT && ticks < 5) {
      stepWorld(world);
      accumulator -= FIXED_DT;
      ticks += 1;
    }
    stepped = ticks > 0;
    if (accumulator >= FIXED_DT) accumulator = 0;
  }
  if (stepped) recordTrails(view.trails, world);
  const pixelRatio = window.devicePixelRatio || 1;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWorld(ctx, world, box.width, box.height, camera, view);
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
