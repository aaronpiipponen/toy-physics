// Fixed step frame loop and entry point for the playground page; pointer and keyboard input reach the world only through recorded events.
import { createWorld, stepWorld, serializeWorld, deserializeWorld, FIXED_DT, SEED, clampWorldContents } from "./world.js";
import { buildPreset } from "./scenarios.js";
import { drawWorld } from "./render.js";
import { mountApp } from "./app.js";
import { recordEvent, findGrabbable } from "./events.js";
import { createClock, advanceClock, recordStepTime, recordFrameRate } from "./clock.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const ZOOM_FACTOR = 1.25;
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function sizeCanvas() {
  const box = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(box.width * dpr));
  canvas.height = Math.max(1, Math.floor(box.height * dpr));
  canvas._cssWidth = box.width; canvas._cssHeight = box.height; canvas._dpr = dpr;
}

sizeCanvas();
let world = createWorld(SEED, canvas._cssWidth, canvas._cssHeight);
world.paused = Boolean(reducedMotion);
let paused = Boolean(reducedMotion);
let currentPreset = "opening";
let tool = "drag";
let showTrails = false;
let showShapes = false;
const camera = { x: 0, y: 0, zoom: 1 };
const clock = createClock();
let replayRecordData = null;

function applyCamera(action) {
  const step = 60;
  if (action === "zoom-in") camera.zoom = Math.min(8, camera.zoom * ZOOM_FACTOR);
  else if (action === "zoom-out") camera.zoom = Math.max(0.2, camera.zoom / ZOOM_FACTOR);
  else if (action === "pan-left") camera.x -= step / camera.zoom;
  else if (action === "pan-right") camera.x += step / camera.zoom;
  else if (action === "pan-up") camera.y -= step / camera.zoom;
  else if (action === "pan-down") camera.y += step / camera.zoom;
  else if (action === "reset") { camera.x = 0; camera.y = 0; camera.zoom = 1; }
}

function rebuildPreset(name) {
  sizeCanvas();
  buildPreset(world, name);
  world.width = canvas._cssWidth; world.height = canvas._cssHeight;
  clampWorldContents(world);
  world.grab = null; world.recordedEvents = [];
  currentPreset = name;
  replayRecordData = { seed: world.seed, preset: name, events: [] };
}

const SLOT_PREFIX = "toy-physics-scenario:";
function slotNames() {
  const names = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith(SLOT_PREFIX)) names.push(key.slice(SLOT_PREFIX.length));
  }
  return names.sort();
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const update = mountApp(document, {
  initialPaused: paused,
  onTogglePause(next) { paused = next; world.paused = next; },
  onStepOnce() { paused = true; world.paused = true; update.setPaused(true); stepWorld(world); },
  onReset() { rebuildPreset(currentPreset); world.paused = paused; update.setStatus(""); },
  onTool(next) { tool = next; },
  onToggleTrails(v) { showTrails = v; world.settings.showTrails = v; if (!v && world.trails) world.trails.clear(); },
  onToggleShapes(v) { showShapes = v; },
  onToggleStats() {},
  onPreset(name) { currentPreset = name; rebuildPreset(name); world.paused = paused; },
  onSave(name) {
    const trimmed = (name || "").trim();
    if (!trimmed) { update.setStatus("Error: give the save a name first."); return; }
    world.paused = paused;
    try {
      localStorage.setItem(SLOT_PREFIX + trimmed, JSON.stringify(serializeWorld(world)));
      update.refreshSlots(slotNames());
      update.setStatus(`Saved “${trimmed}”.`);
    } catch (error) { update.setStatus(`Error: could not save: ${error.message}`); }
  },
  onLoad(name) {
    const trimmed = (name || "").trim();
    const raw = trimmed ? localStorage.getItem(SLOT_PREFIX + trimmed) : null;
    if (!raw) { update.setStatus("Error: no saved scenario with that name."); return; }
    try {
      const loaded = deserializeWorld(JSON.parse(raw), canvas._cssWidth, canvas._cssHeight);
      world = loaded;
      paused = world.paused; update.setPaused(paused);
      replayRecordData = null;
      update.setStatus(`Loaded “${trimmed}”.`);
    } catch (error) { update.setStatus(`Error: could not load scenario: ${error.message}`); }
  },
  onExport() {
    world.paused = paused;
    downloadJson("toy-physics-scenario.json", serializeWorld(world));
  },
  onExportReplay() {
    const record = replayRecordData || { seed: world.seed, preset: currentPreset, events: world.recordedEvents };
    downloadJson("toy-physics-replay.json", record);
  },
  onImport(file) {
    file.text().then((text) => {
      try {
        const loaded = deserializeWorld(JSON.parse(text), canvas._cssWidth, canvas._cssHeight);
        world = loaded;
        paused = world.paused; update.setPaused(paused);
        replayRecordData = null;
        update.setStatus("Imported scenario.");
      } catch (error) {
        update.setStatus(`Error: import failed: ${error.message}`);
        throw error;
      }
    }).catch(() => {});
  },
  onCamera(action) { applyCamera(action); },
});
update.refreshSlots(slotNames());
update.setPaused(paused);

// Pointer input: every effect goes through recordEvent.
function screenToWorld(clientX, clientY) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (clientX - box.left) / camera.zoom + camera.x,
    y: (clientY - box.top) / camera.zoom + camera.y,
  };
}

let panning = null;
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture?.(event.pointerId);
  const point = screenToWorld(event.clientX, event.clientY);
  if (tool === "drag") {
    const target = findGrabbable(world, point);
    if (target) recordEvent(world, { type: "grab", targetId: target.id, point });
    else panning = { x: event.clientX, y: event.clientY, camX: camera.x, camY: camera.y };
  } else if (tool === "add-body") {
    recordEvent(world, { type: "add-body", position: point, radius: 16, material: "wood" });
  } else if (tool === "add-cloth") {
    recordEvent(world, { type: "add-cloth", origin: { x: point.x - 55, y: point.y - 33 }, columns: 6, rows: 4, spacing: 22 });
  } else if (tool === "erase") {
    const target = findGrabbable(world, point);
    if (target) recordEvent(world, { type: "erase", targetId: target.id });
    else recordEvent(world, { type: "erase", point });
  }
});
canvas.addEventListener("pointermove", (event) => {
  if (world.grab) {
    recordEvent(world, { type: "move", point: screenToWorld(event.clientX, event.clientY) });
  } else if (panning) {
    camera.x = panning.camX - (event.clientX - panning.x) / camera.zoom;
    camera.y = panning.camY - (event.clientY - panning.y) / camera.zoom;
  }
});
function endPointer() {
  if (world.grab) recordEvent(world, { type: "release" });
  panning = null;
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);

// Keyboard equivalents for the buttons and every pointer tool.
addEventListener("keydown", (event) => {
  const tag = event.target?.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  const key = event.key;
  const center = { x: camera.x + (canvas._cssWidth || 800) / 2 / camera.zoom, y: camera.y + 80 };
  if (key === " ") { event.preventDefault(); paused = !paused; world.paused = paused; update.setPaused(paused); }
  else if (key === "." ) { paused = true; world.paused = true; update.setPaused(true); stepWorld(world); }
  else if (key === "r" || key === "R") rebuildPreset(currentPreset);
  else if (key === "v" || key === "V") { tool = "drag"; update.setTool("drag"); }
  else if (key === "b" || key === "B") { tool = "add-body"; update.setTool("add-body"); recordEvent(world, { type: "add-body", position: center, radius: 16, material: "wood" }); }
  else if (key === "c" || key === "C") { tool = "add-cloth"; update.setTool("add-cloth"); recordEvent(world, { type: "add-cloth", origin: { x: center.x - 55, y: center.y - 33 }, columns: 6, rows: 4, spacing: 22 }); }
  else if (key === "e" || key === "E") { tool = "erase"; update.setTool("erase"); }
  else if (key === "t" || key === "T") { showTrails = !showTrails; world.settings.showTrails = showTrails; update.setToggle("trails", showTrails); }
  else if (key === "h" || key === "H") { showShapes = !showShapes; update.setToggle("shapes", showShapes); }
  else if (key === "s" || key === "S") { const btn = document.getElementById("stats-button"); btn?.click(); }
  else if (key === "+" || key === "=") applyCamera("zoom-in");
  else if (key === "-" || key === "_") applyCamera("zoom-out");
  else if (key === "0") applyCamera("reset");
  else if (key === "ArrowLeft") { applyCamera("pan-left"); event.preventDefault(); }
  else if (key === "ArrowRight") { applyCamera("pan-right"); event.preventDefault(); }
  else if (key === "ArrowUp") { applyCamera("pan-up"); event.preventDefault(); }
  else if (key === "ArrowDown") { applyCamera("pan-down"); event.preventDefault(); }
});

addEventListener("resize", () => {
  sizeCanvas();
  world.width = canvas._cssWidth; world.height = canvas._cssHeight;
  clampWorldContents(world);
});

let lastTime = null;
function frame() {
  const time = performance.now();
  if (lastTime === null) lastTime = time;
  const elapsed = Math.min(0.25, Math.max(0, (time - lastTime) / 1000));
  lastTime = time;
  recordFrameRate(clock, elapsed);
  if (!paused) {
    const ticks = advanceClock(clock, elapsed, FIXED_DT);
    for (let i = 0; i < ticks; i += 1) {
      const start = performance.now();
      stepWorld(world);
      recordStepTime(clock, performance.now() - start);
    }
  }
  const dpr = canvas._dpr || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawWorld(ctx, world, canvas._cssWidth, canvas._cssHeight, { camera, showTrails, showShapes });
  update(world, { fps: clock.fps, stepMs: clock.stepMsMean });
}

let queueToken = 0;
function queueFrame() {
  const token = ++queueToken;
  requestAnimationFrame(() => {
    if (token !== queueToken) return;
    queueToken += 1; frame(); queueFrame();
  });
  setTimeout(() => {
    if (token !== queueToken) return;
    queueToken += 1; frame(); queueFrame();
  }, 34);
}
queueFrame();
