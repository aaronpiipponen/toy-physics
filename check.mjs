// Headless deterministic check for the opening world state and preset scenes.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld, SCENARIO_VERSION } from "./js/world.js";
import { PRESETS, saveScenario, loadScenario, parseScenario, replayScenario } from "./js/scenarios.js";
import { recordEvent, applyEvent } from "./js/events.js";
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

const stackWorld = buildPreset(PRESETS.find((preset) => preset.name === "Stack Corner"));
for (let tick = 0; tick < 600; tick += 1) stepWorld(stackWorld);
const stackDistinct = new Set(stackWorld.bodies.map((body) => `${Math.round(body.position.x)},${Math.round(body.position.y)}`)).size;
const stackYs = stackWorld.bodies.map((body) => body.position.y);
const stackRange = Math.max(...stackYs) - Math.min(...stackYs);
if (stackWorld.bodies.length !== 30) throw new Error(`Stack Corner holds ${stackWorld.bodies.length} bodies`);
if (stackDistinct < 28) throw new Error(`Stack Corner holds ${stackDistinct} distinct settled positions`);
if (stackRange <= 60) throw new Error(`Stack Corner settled y range is ${stackRange}`);

const stressWorld = buildPreset(PRESETS.find((preset) => preset.name === "Stress"));
for (let tick = 0; tick < 600; tick += 1) stepWorld(stressWorld);
const stressDistinct = new Set(stressWorld.bodies.map((body) => `${Math.round(body.position.x)},${Math.round(body.position.y)}`)).size;
const stressYs = stressWorld.bodies.map((body) => body.position.y);
const stressRange = Math.max(...stressYs) - Math.min(...stressYs);
if (stressRange <= stressWorld.height * 0.55) throw new Error(`Stress settled y range is ${stressRange}`);
if (stressDistinct <= 1800) throw new Error(`Stress holds ${stressDistinct} distinct settled positions`);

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
const badNumberCases = [
  ["tick Infinity", (clone) => { clone.tick = Infinity; }],
  ["tick 1.5", (clone) => { clone.tick = 1.5; }],
  ["tick -1", (clone) => { clone.tick = -1; }],
  ["width -1", (clone) => { clone.width = -1; }],
  ["width 1.5", (clone) => { clone.width = 1.5; }],
  ["height NaN", (clone) => { clone.height = NaN; }],
  ["settings.constraintIterations -1", (clone) => { clone.settings.constraintIterations = -1; }],
  ["settings.constraintIterations 2.5", (clone) => { clone.settings.constraintIterations = 2.5; }],
  ["particles.position Infinity", (clone) => { clone.particles[0].position.x = Infinity; }],
  ["bodies.velocity NaN", (clone) => { clone.bodies[0].velocity.y = NaN; }],
  ["bodies.radius 0", (clone) => { clone.bodies[0].radius = 0; }],
  ["bodies.radius -2", (clone) => { clone.bodies[0].radius = -2; }],
  ["constraints.rest -1", (clone) => { clone.constraints[0].rest = -1; }],
];
for (const [label, mutate] of badNumberCases) {
  const clone = structuredClone(serialized);
  mutate(clone);
  expectThrow(() => deserializeWorld(clone), `${label} did not throw`);
}
const zeroRest = structuredClone(serialized);
zeroRest.constraints[0].rest = 0;
const zeroRestWorld = deserializeWorld(zeroRest);
if (zeroRestWorld.constraints[0].rest !== 0) throw new Error("zero constraint rest did not load as 0");

const replayWorld = buildPreset(drapePreset);
if (replayWorld.recordedEvents.length !== 0) throw new Error("fresh replay world holds recorded events");
const replayIndex = Math.floor(replayWorld.particles.length / 2);
for (let tick = 0; tick < 30; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "pin", index: replayIndex });
for (let tick = 0; tick < 50; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "unpin", index: replayIndex });
for (let tick = 0; tick < 80; tick += 1) stepWorld(replayWorld);
if (replayWorld.tick !== 160) throw new Error(`replay world tick is ${replayWorld.tick}`);
if (replayWorld.recordedEvents.length !== 2) throw new Error("replay world holds the wrong recorded event count");
if (replayWorld.recordedEvents[0].tick !== 30) throw new Error("pin event carries the wrong tick");
if (replayWorld.recordedEvents[1].tick !== 80) throw new Error("unpin event carries the wrong tick");
const replayRecord = {
  seed: replayWorld.seed,
  preset: "Cloth Drape",
  events: replayWorld.recordedEvents.map((event) => ({ ...event })),
  tick: replayWorld.tick,
};
const replayed = replayScenario(replayRecord, replayWorld.width, replayWorld.height);
if (JSON.stringify(serializeWorld(replayed)) !== JSON.stringify(serializeWorld(replayWorld))) {
  throw new Error("replayed world differs at the checked tick");
}
if (replayed.recordedEvents.length !== 0) throw new Error("replayed world holds recorded events");
const smallerReplay = replayScenario(replayRecord, 480, 270);
if (smallerReplay.width !== 480) throw new Error("smaller replay width differs from the requested width");
if (JSON.stringify(serializeWorld(smallerReplay)) === JSON.stringify(serializeWorld(replayed))) {
  throw new Error("smaller replay matches the 960 by 540 replay");
}
const ballRainPreset = PRESETS.find((preset) => preset.name === "Ball Rain");
const emptyReplay = replayScenario({ seed: SEED, preset: "Ball Rain", events: [], tick: 0 }, 960, 540);
if (JSON.stringify(serializeWorld(emptyReplay)) !== JSON.stringify(serializeWorld(buildPreset(ballRainPreset)))) {
  throw new Error("empty replay differs from a fresh Ball Rain build");
}
expectThrow(() => replayScenario({ seed: SEED, preset: "Nope", events: [], tick: 0 }, 960, 540), "unknown replay preset did not throw");
expectThrow(
  () => replayScenario({ seed: SEED, preset: "Ball Rain", events: [{ tick: 1, type: "pin", index: 0 }], tick: 0 }, 960, 540),
  "out of range replay event tick did not throw",
);
expectThrow(() => recordEvent(replayWorld, { type: "pin", index: replayWorld.particles.length }), "out of range recorded index did not throw");
if (replayWorld.recordedEvents.length !== 2) throw new Error("invalid recorded event was recorded");
expectThrow(() => applyEvent(replayWorld, { type: "jump", index: 0 }), "unknown event type did not throw");
if (deserializeWorld(serialized).recordedEvents.length !== 0) throw new Error("loaded world holds recorded events");

console.log("ok");
