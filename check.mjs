// Headless deterministic check for the seeded presets, ids, outlines, the grab pull, recorded events,
// the scenario round trip and deterministic replay.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld } from "./js/world.js";
import {
  PRESETS,
  serializeScenario,
  deserializeScenario,
  listSlotNames,
  saveSlot,
  loadSlot,
  createReplayRecord,
  replayWorld,
} from "./js/scenarios.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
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
const outline = bodyOutline(first.bodies[0]);
if (outline.kind !== "circle" || outline.radius !== first.bodies[0].radius) throw new Error("circle outline is wrong");

const grabbed = createWorld(SEED, 960, 540);
const body = grabbed.bodies[0];
const point = { x: body.position.x + 200, y: body.position.y };
body.sleeping = true;
grabbed.grab = { target: body, point };
const constraintCount = grabbed.constraints.length;
stepWorld(grabbed);
if (body.sleeping || !(body.position.x > point.x - 200)) throw new Error("grab did not wake and pull its body");
if (grabbed.constraints.length !== constraintCount) throw new Error("grab entered the constraint list");
const pinned = createWorld(SEED, 960, 540);
const loose = pinned.particles.find((particle) => !particle.pinned);
recordEvent(pinned, { type: "pin", targetId: loose.id });
if (!loose.pinned || pinned.recordedEvents.length !== 1 || pinned.recordedEvents[0].tick !== 0) {
  throw new Error("pin event did not apply by id or was not recorded at its tick");
}
applyEvent(pinned, { tick: 0, type: "unpin", targetId: loose.id });
if (loose.pinned) throw new Error("unpin event did not apply by id");
let unknownThrew = false;
try {
  applyEvent(pinned, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");

function buildPreset(name) {
  const preset = PRESETS.find((candidate) => candidate.name === name);
  if (preset === undefined) throw new Error(`missing preset ${name}`);
  const world = createWorld(SEED, 960, 540);
  preset.build(world);
  return world;
}

if (PRESETS.length !== 6) throw new Error(`expected six presets, found ${PRESETS.length}`);
for (const preset of PRESETS) {
  const left = createWorld(SEED, 960, 540);
  const right = createWorld(SEED, 960, 540);
  preset.build(left);
  preset.build(right);
  if (left.particles.length === 0 && left.bodies.length === 0) {
    throw new Error(`preset ${preset.name} built an empty world`);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} builds differently on two runs`);
  }
  for (let tick = 0; tick < 30; tick += 1) {
    stepWorld(left);
    stepWorld(right);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} diverges after stepping`);
  }
}

const stress = buildPreset("Stress");
if (stress.bodies.length !== 2000) throw new Error(`Stress placed ${stress.bodies.length} bodies`);

const resetPreset = "Cloth drape";
const zero = snapshot(buildPreset(resetPreset));
const running = buildPreset(resetPreset);
for (let tick = 0; tick < 600; tick += 1) stepWorld(running);
if (JSON.stringify(zero) === JSON.stringify(snapshot(running))) {
  throw new Error(`${resetPreset} did not move before reset`);
}
const reset = buildPreset(resetPreset);
if (JSON.stringify(snapshot(reset)) !== JSON.stringify(zero)) {
  throw new Error(`reset of ${resetPreset} did not reproduce its tick zero positions`);
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}

function expectThrow(label, run, pattern) {
  let thrown = null;
  try {
    run();
  } catch (error) {
    thrown = error;
  }
  if (thrown === null) throw new Error(`${label} did not throw`);
  if (!thrown.message.includes(pattern)) {
    throw new Error(`${label} threw ${thrown.message}`);
  }
}

const stepped = buildPreset("Cloth drape");
for (let tick = 0; tick < 40; tick += 1) stepWorld(stepped);
const serialized = JSON.parse(JSON.stringify(serializeWorld(stepped)));
const restored = deserializeWorld(serialized);
if ("grab" in serialized || "recordedEvents" in serialized) {
  throw new Error("saved scenario carries grab or recordedEvents");
}
if (canonical(serializeWorld(restored)) !== canonical(serialized)) {
  throw new Error("scenario round trip does not match");
}
if (restored.grab !== null || restored.recordedEvents.length !== 0) {
  throw new Error("restored world holds grab or recorded events");
}
for (const constraint of restored.constraints) {
  if (!restored.particles.includes(constraint.a) || !restored.particles.includes(constraint.b)) {
    throw new Error("restored constraint endpoint is not a particle of the restored world");
  }
}
for (let tick = 0; tick < 40; tick += 1) {
  stepWorld(stepped);
  stepWorld(restored);
}
if (JSON.stringify(snapshot(stepped)) !== JSON.stringify(snapshot(restored))) {
  throw new Error("restored world diverges from the original after stepping");
}

const scenarioWorld = buildPreset("Cloth drape");
for (let tick = 0; tick < 25; tick += 1) stepWorld(scenarioWorld);
const envelope = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, true)));
const restoredScenario = deserializeScenario(envelope);
if (canonical(serializeWorld(restoredScenario.world)) !== canonical(serializeWorld(scenarioWorld))) {
  throw new Error("scenario envelope round trip does not match");
}
if (restoredScenario.paused !== true) throw new Error("scenario envelope lost the paused state");
expectThrow(
  "bad version envelope",
  () => deserializeScenario({ ...serialized, version: 99 }),
  "unsupported scenario version: 99",
);
const missingParticles = structuredClone(serialized);
delete missingParticles.particles;
expectThrow("missing particles", () => deserializeScenario(missingParticles), "bad scenario shape");
expectThrow(
  "non-boolean paused",
  () => deserializeScenario({ ...serialized, paused: "yes" }),
  "bad scenario shape: paused must be a boolean",
);
expectThrow(
  "zero nextId",
  () => deserializeWorld({ ...serialized, nextId: 0 }),
  "bad scenario shape",
);
const missingPosition = structuredClone(serialized);
delete missingPosition.particles[0].position;
expectThrow("missing particle position", () => deserializeWorld(missingPosition), "bad scenario shape");

const openingSerialized = JSON.parse(JSON.stringify(serializeWorld(buildPreset("Opening"))));
const badKind = structuredClone(openingSerialized);
badKind.bodies[0].kind = "polygon";
expectThrow("unknown body kind", () => deserializeWorld(badKind), "bad scenario shape");
const badMaterial = structuredClone(openingSerialized);
badMaterial.bodies[0].material = "rubber";
expectThrow("unknown body material", () => deserializeWorld(badMaterial), "bad scenario shape");
const badConstraint = structuredClone(serialized);
const maxId = Math.max(...badConstraint.particles.map((particle) => particle.id));
badConstraint.constraints[0].a = maxId + 1;
expectThrow(
  "unresolved constraint endpoint",
  () => deserializeWorld(badConstraint),
  `no particle with id ${maxId + 1}`,
);

const slotBacking = new Map();
const slotStorage = {
  getItem(key) {
    return slotBacking.has(key) ? slotBacking.get(key) : null;
  },
  setItem(key, value) {
    slotBacking.set(key, String(value));
  },
};
const slotScenario = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, false)));
const savedName = saveSlot(slotStorage, "  first  ", slotScenario);
if (savedName !== "first") throw new Error(`saveSlot returned ${savedName}`);
saveSlot(slotStorage, "second", slotScenario);
const names = listSlotNames(slotStorage);
if (JSON.stringify(names) !== JSON.stringify(["first", "second"])) {
  throw new Error(`slot names are ${JSON.stringify(names)}`);
}
if (canonical(loadSlot(slotStorage, "first")) !== canonical(slotScenario)) {
  throw new Error("loaded slot scenario differs from the saved scenario");
}
expectThrow("missing slot", () => loadSlot(slotStorage, "missing"), "no saved slot named missing");
expectThrow("blank slot name", () => saveSlot(slotStorage, "   ", slotScenario), "slot name is required");

const replayRun = buildPreset("Cloth drape");
const replayParticle = replayRun.particles.find((particle) => !particle.pinned);
recordEvent(replayRun, { type: "pin", targetId: replayParticle.id });
for (let tick = 0; tick < 15; tick += 1) stepWorld(replayRun);
recordEvent(replayRun, { type: "unpin", targetId: replayParticle.id });
for (let tick = 0; tick < 25; tick += 1) stepWorld(replayRun);
const record = createReplayRecord(replayRun, "Cloth drape");
if (record.seed !== SEED) throw new Error(`replay record seed is ${record.seed}`);
if (record.preset !== "Cloth drape") throw new Error(`replay record preset is ${record.preset}`);
if (record.events.length !== 2) throw new Error(`replay record holds ${record.events.length} events`);
if (record.events[0].tick !== 0 || record.events[0].type !== "pin" || record.events[0].targetId !== replayParticle.id) {
  throw new Error("replay record first event does not match the recorded pin");
}
if (
  record.events[1].tick !== 15 ||
  record.events[1].type !== "unpin" ||
  record.events[1].targetId !== replayParticle.id
) {
  throw new Error("replay record second event does not match the recorded unpin");
}
const replayed = replayWorld(record, 960, 540, 40);
const replayedAgain = replayWorld(record, 960, 540, 40);
if (replayed.tick !== 40 || replayedAgain.tick !== 40) {
  throw new Error(`replayed worlds are at ticks ${replayed.tick} and ${replayedAgain.tick}`);
}
if (JSON.stringify(snapshot(replayed)) !== JSON.stringify(snapshot(replayRun))) {
  throw new Error("replayed positions differ from the recorded run at tick 40");
}
if (JSON.stringify(snapshot(replayedAgain)) !== JSON.stringify(snapshot(replayed))) {
  throw new Error("two replays of one record differ at tick 40");
}
if (canonical(createReplayRecord(replayed, "Cloth drape")) !== canonical(record)) {
  throw new Error("replayed world does not keep the record's events");
}
console.log("ok");
