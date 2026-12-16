// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { PRESETS, saveScenario, loadScenario, parseScenario, exportText, replayScenario } from "./scenarios.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
let selectedPreset = PRESETS[0];
let replayBase = null;
let accumulator = 0;

function buildSelectedPreset() {
  sizeCanvas();
  world = createWorld(SEED, canvas.width, canvas.height);
  selectedPreset.build(world);
  replayBase = { seed: SEED, preset: selectedPreset.name, width: world.width, height: world.height };
  accumulator = 0;
}

let world;
buildSelectedPreset();
let paused = false;
const update = mountApp(document, {
  onReset() {
    buildSelectedPreset();
  },
  onPresetChange(name) {
    const preset = PRESETS.find((candidate) => candidate.name === name);
    if (!preset) throw new Error(`unknown preset "${name}"`);
    selectedPreset = preset;
    buildSelectedPreset();
  },
  onSaveScenario(name) {
    saveScenario(localStorage, name, world, paused);
  },
  onLoadScenario(name) {
    const { world: loadedWorld, paused: loadedPaused } = loadScenario(localStorage, name);
    world = loadedWorld;
    replayBase = null;
    accumulator = 0;
    update.setPaused(loadedPaused);
  },
  onExportScenario() {
    return { text: exportText(world, paused), filename: "scenario.json" };
  },
  async onImportScenario(text) {
    const { world: loadedWorld, paused: loadedPaused } = parseScenario(text);
    world = loadedWorld;
    replayBase = null;
    accumulator = 0;
    update.setPaused(loadedPaused);
  },
  onReplayScenario() {
    if (replayBase === null) throw new Error("reset a preset before replay");
    const record = {
      seed: replayBase.seed,
      preset: replayBase.preset,
      events: world.recordedEvents.map((event) => ({ ...event })),
      tick: world.tick,
    };
    const replayed = replayScenario(record, replayBase.width, replayBase.height);
    replayed.recordedEvents = record.events.map((event) => ({ ...event }));
    world = replayed;
    accumulator = 0;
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
