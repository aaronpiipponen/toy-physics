// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED, resizeWorld } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { createCamera, panCamera, zoomCamera, viewCenter } from "./camera.js";
import { createPointerTools } from "./interaction.js";
import { recordEvent } from "./events.js";

/** Blank canvas strip in CSS pixels below the world floor. */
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
let world = createWorld(SEED, viewport.width, Math.max(1, viewport.height - FLOOR_MARGIN));
resizeWorld(world, viewport.width, Math.max(1, viewport.height - FLOOR_MARGIN));
let camera = createCamera();
let paused = false;
const display = { trails: false, collisionShapes: false, keyboardPoint: null };
const pointerTools = createPointerTools(canvas, () => world, () => camera);
const update = mountApp(document, {
  onReset() {
    viewport = sizeCanvas();
    world = createWorld(SEED, viewport.width, Math.max(1, viewport.height - FLOOR_MARGIN));
    resizeWorld(world, viewport.width, Math.max(1, viewport.height - FLOOR_MARGIN));
    camera = createCamera();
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
});

addEventListener("resize", () => {
  viewport = sizeCanvas();
  resizeWorld(world, viewport.width, Math.max(1, viewport.height - FLOOR_MARGIN));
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
  display.keyboardPoint = pointerTools.getKeyboardPoint();
  drawWorld(ctx, world, viewport, camera, display);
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
