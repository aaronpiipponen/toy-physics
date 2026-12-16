// Headless deterministic check for the opening world state and preset scenes.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld, SCENARIO_VERSION } from "./js/world.js";
import { PRESETS, saveScenario, loadScenario, parseScenario } from "./js/scenarios.js";
import "./js/cloth.js";
import "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
for (let tick = 0; tick < 600; tick += 1) {
  stepWorld(first);
  stepWorld(second);
}
const a = snapshot(first);
const b = snapshot(second);
if (a.particles.length === 0 || a.bodies.length === 0 || a.particles.length !== b.particles.length) {
  throw new Error("opening state counters are zero or mismatched");
}
for (let index = 0; index < a.particles.length; index += 1) {
  if (JSON.stringify(a.particles[index]) !== JSON.stringify(b.particles[index])) {
    throw new Error(`particle ${index} differs at tick ${first.tick}`);
  }
}
for (let index = 0; index < a.bodies.length; index += 1) {
  if (JSON.stringify(a.bodies[index]) !== JSON.stringify(b.bodies[index])) {
    throw new Error(`body ${index} differs at tick ${first.tick}`);
  }
}
function buildPreset(preset) {
  const built = createWorld(SEED, 960, 540);
  preset.build(built);
  return built;
}

function serializedPositions(world) {
  return JSON.stringify(snapshot(world));
}

if (PRESETS.length !== 6) throw new Error("preset list does not hold six presets");
for (const preset of PRESETS) {
  const builtFirst = buildPreset(preset);
  const builtSecond = buildPreset(preset);
  if (serializedPositions(builtFirst) !== serializedPositions(builtSecond)) {
    throw new Error(`preset ${preset.name} builds differ`);
  }
  if (preset.name === "Stress" && builtFirst.bodies.length !== 2000) {
    throw new Error(`Stress holds ${builtFirst.bodies.length} bodies`);
  }
}

const resetPreset = PRESETS.find((preset) => preset.name === "Ball Rain");
const resetWorld = buildPreset(resetPreset);
const tickZero = serializedPositions(resetWorld);
for (let tick = 0; tick < 600; tick += 1) stepWorld(resetWorld);
const rebuilt = buildPreset(resetPreset);
if (rebuilt.tick !== 0) throw new Error("rebuilt preset tick is not zero");
if (serializedPositions(rebuilt) !== tickZero) {
  throw new Error("reset does not reproduce the selected preset tick zero positions");
}

function expectThrow(fn, label) {
  let threw = false;
  try { fn(); } catch { threw = true; }
  if (!threw) throw new Error(label);
}

const drapePreset = PRESETS.find((preset) => preset.name === "Cloth Drape");
const drapeWorld = buildPreset(drapePreset);
for (let tick = 0; tick < 120; tick += 1) stepWorld(drapeWorld);
const serialized = serializeWorld(drapeWorld);
const loadedWorld = deserializeWorld(serialized);
if (JSON.stringify(serializeWorld(loadedWorld)) !== JSON.stringify(serialized)) {
  throw new Error("world round trip re-serialization differs");
}
if (loadedWorld.particles.length === 0 || loadedWorld.constraints.length === 0) {
  throw new Error("loaded world holds no particles or constraints");
}
for (let index = 0; index < loadedWorld.constraints.length; index += 1) {
  if (loadedWorld.constraints[index].a !== loadedWorld.particles[serialized.constraints[index].a]) {
    throw new Error(`loaded constraint ${index} endpoint a differs`);
  }
  if (loadedWorld.constraints[index].b !== loadedWorld.particles[serialized.constraints[index].b]) {
    throw new Error(`loaded constraint ${index} endpoint b differs`);
  }
}
for (let tick = 0; tick < 120; tick += 1) {
  stepWorld(drapeWorld);
  stepWorld(loadedWorld);
}
if (JSON.stringify(serializeWorld(drapeWorld)) !== JSON.stringify(serializeWorld(loadedWorld))) {
  throw new Error("worlds diverge after load");
}
const serializedText = JSON.stringify(serialized);
loadedWorld.particles[0].position.x += 1000;
if (JSON.stringify(serialized) !== serializedText) throw new Error("loaded world shares a particle with serialized data");

const fakeStorage = {
  values: new Map(),
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; },
  setItem(key, value) { this.values.set(key, value); },
  removeItem(key) { this.values.delete(key); },
};
saveScenario(fakeStorage, "round trip", drapeWorld, true);
const slotLoaded = loadScenario(fakeStorage, "round trip");
if (slotLoaded.paused !== true) throw new Error("slot round trip paused differs");
if (JSON.stringify(serializeWorld(slotLoaded.world)) !== JSON.stringify(serializeWorld(drapeWorld))) {
  throw new Error("slot round trip world differs");
}
expectThrow(() => loadScenario(fakeStorage, "absent"), "missing slot did not throw");
expectThrow(() => saveScenario(fakeStorage, "  ", drapeWorld, false), "blank scenario name did not throw");
fakeStorage.setItem("toy-physics-scenario:broken", "{not json");
expectThrow(() => loadScenario(fakeStorage, "broken"), "invalid JSON slot did not throw");

const imported = parseScenario(JSON.stringify({ paused: false, world: serialized }));
if (JSON.stringify(serializeWorld(imported.world)) !== JSON.stringify(serialized)) {
  throw new Error("imported world differs");
}
expectThrow(() => deserializeWorld({ ...serialized, version: SCENARIO_VERSION + 1 }), "bad version did not throw");
const badIndex = {
  ...serialized,
  constraints: serialized.constraints.map((constraint, index) => (index === 0 ? { ...constraint, a: serialized.particles.length } : constraint)),
};
expectThrow(() => deserializeWorld(badIndex), "out of range constraint index did not throw");

console.log("ok");
