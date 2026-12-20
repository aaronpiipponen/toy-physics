// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS } from "./scenarios.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const presetSelect = document.getElementById("preset-select");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

let selectedPreset = presetSelect.value;
let paused = false;
let lastTime = null;
let accumulator = 0;

function rebuild() {
  sizeCanvas();
  const preset = PRESETS.find((candidate) => candidate.name === selectedPreset);
  if (preset === undefined) throw new Error(`unknown preset: ${selectedPreset}`);
  world = createWorld(SEED, canvas.width, canvas.height);
  preset.build(world);
  accumulator = 0;
}

let world = null;
const controller = mountApp(document, {
  onReset() {
    rebuild();
  },
  onSelectPreset(name) {
    selectedPreset = name;
    rebuild();
  },
  onTogglePause(nextPaused) {
    paused = nextPaused;
  },
});
rebuild();

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
});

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
  drawWorld(ctx, world, canvas.width, canvas.height);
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
