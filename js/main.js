// Fixed step frame loop and entry point for the playground page.
import { createWorld, stepWorld, FIXED_DT, SEED } from "./world.js";
import {
  PRESETS,
  saveSlot,
  loadSlot,
  listSlotNames,
  scenarioToJson,
  scenarioFromJson,
} from "./scenarios.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(box.width));
  canvas.height = Math.max(1, Math.floor(box.height));
}

sizeCanvas();
let selectedPreset = PRESETS[0].name;

/** Build a world for the named preset at its tick zero state. */
function createPresetWorld(name, width, height) {
  const preset = PRESETS.find((entry) => entry.name === name);
  if (preset === undefined) throw new Error(`unknown preset: ${name}`);
  const next = createWorld(SEED, width, height);
  preset.build(next);
  return next;
}

let world = createPresetWorld(selectedPreset, canvas.width, canvas.height);
let paused = false;
/** Resize to the canvas, adopt a loaded world and restore its pause state. */
function applyLoaded({ world: loaded, paused: savedPaused }) {
  sizeCanvas();
  loaded.width = canvas.width;
  loaded.height = canvas.height;
  world = loaded;
  setPaused(savedPaused);
}

const { update, setPaused } = mountApp(
  document,
  {
    onReset() {
      sizeCanvas();
      world = createPresetWorld(selectedPreset, canvas.width, canvas.height);
    },
    onSelectPreset(name) {
      selectedPreset = name;
      sizeCanvas();
      world = createPresetWorld(selectedPreset, canvas.width, canvas.height);
    },
    onTogglePause(nextPaused) {
      paused = nextPaused;
    },
    getSavedSlotNames() {
      return listSlotNames(localStorage);
    },
    onSaveSlot(name) {
      saveSlot(localStorage, name, world, paused);
    },
    onLoadSlot(name) {
      applyLoaded(loadSlot(localStorage, name));
    },
    onImportScenario(file) {
      return file.text().then((text) => {
        applyLoaded(scenarioFromJson(text));
      });
    },
    onExportScenario() {
      const blob = new Blob([scenarioToJson(world, paused)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "scenario.json";
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
  },
  paused,
);

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas.width;
  world.height = canvas.height;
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
