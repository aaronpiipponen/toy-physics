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

function expectThrow(label, run) {
  try {
    run();
  } catch {
    return;
  }
  throw new Error(`${label} did not throw`);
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
expectThrow("unknown event type", () => applyEvent(pinned, { tick: 0, type: "unknown" }));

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
const runningSnapshot = snapshot(running);
if (JSON.stringify(zero) === JSON.stringify(runningSnapshot)) {
  throw new Error(`${resetPreset} did not move before reset`);
}
let maxDisplacement = 0;
for (let index = 0; index < zero.particles.length; index += 1) {
  const dx = runningSnapshot.particles[index].x - zero.particles[index].x;
  const dy = runningSnapshot.particles[index].y - zero.particles[index].y;
  maxDisplacement = Math.max(maxDisplacement, Math.hypot(dx, dy));
}
if (!(maxDisplacement > 5)) {
  throw new Error(`${resetPreset} displaced at most ${maxDisplacement} px before reset`);
}
const reset = buildPreset(resetPreset);
if (JSON.stringify(snapshot(reset)) !== JSON.stringify(zero)) {
  throw new Error(`reset of ${resetPreset} did not reproduce its tick zero positions`);
}

const opening = createWorld(SEED, 960, 540);
const openingPinned = opening.particles.filter((particle) => particle.pinned);
if (
  openingPinned.length !== 1 ||
  openingPinned[0] !== opening.particles[0] ||
  openingPinned[0].position.x !== 120 ||
  openingPinned[0].position.y !== 60
) {
  throw new Error("opening cloth is not anchored only at its top-left particle");
}
const openingAnchor = { ...opening.particles[0].position };
const openingZero = snapshot(opening);
for (let tick = 0; tick < 60; tick += 1) stepWorld(opening);
const openingNow = snapshot(opening);
if (
  openingNow.particles[0].x !== openingAnchor.x ||
  openingNow.particles[0].y !== openingAnchor.y
) {
  throw new Error("opening cloth anchor moved");
}
let openingDrop = 0;
for (let index = 1; index < opening.particles.length; index += 1) {
  openingDrop = Math.max(openingDrop, openingNow.particles[index].y - openingZero.particles[index].y);
}
if (!(openingDrop > 1)) throw new Error(`opening cloth dropped ${openingDrop} px`);

const stack = buildPreset("Stack corner");
if (stack.bodies.length !== 25) throw new Error(`Stack corner placed ${stack.bodies.length} bodies`);
if (!stack.bodies.every((body) => body.sleeping === true)) {
  throw new Error("Stack corner bodies do not start asleep");
}
const stackZero = snapshot(stack);
for (let tick = 0; tick < 600; tick += 1) stepWorld(stack);
if (JSON.stringify(snapshot(stack)) !== JSON.stringify(stackZero)) {
  throw new Error("Stack corner bodies moved while resting");
}
const levelCounts = new Map();
const roundedPositions = new Set();
for (const body of stack.bodies) {
  const y = Math.round(body.position.y);
  levelCounts.set(y, (levelCounts.get(y) ?? 0) + 1);
  roundedPositions.add(`${Math.round(body.position.x)},${y}`);
}
if (levelCounts.size !== 5 || [...levelCounts.values()].some((count) => count !== 5)) {
  throw new Error("Stack corner bodies do not form five rows of five");
}
if (roundedPositions.size !== 25) {
  throw new Error(`Stack corner holds ${roundedPositions.size} distinct positions`);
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

const isolatedSource = buildPreset("Cloth drape");
const isolatedSerialized = serializeWorld(isolatedSource);
const isolatedCanonical = canonical(isolatedSerialized);
isolatedSource.particles[0].position.x += 1;
if (canonical(isolatedSerialized) !== isolatedCanonical) {
  throw new Error("serialized scenario changes when the source world mutates");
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
const envelope = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, true, "Cloth drape")));
const restoredScenario = deserializeScenario(envelope);
if (canonical(serializeWorld(restoredScenario.world)) !== canonical(serializeWorld(scenarioWorld))) {
  throw new Error("scenario envelope round trip does not match");
}
if (restoredScenario.paused !== true) throw new Error("scenario envelope lost the paused state");
if (restoredScenario.preset !== "Cloth drape") throw new Error("scenario envelope lost the preset name");
const playingEnvelope = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, false, "Cloth drape")));
const restoredPlaying = deserializeScenario(playingEnvelope);
if (restoredPlaying.paused !== false) throw new Error("scenario envelope lost the playing state");
if (restoredPlaying.preset !== "Cloth drape") throw new Error("scenario envelope lost the playing preset name");
if (canonical(serializeWorld(restoredPlaying.world)) !== canonical(serializeWorld(scenarioWorld))) {
  throw new Error("playing scenario envelope round trip does not match");
}
expectThrow("bad version envelope", () => deserializeScenario({ ...envelope, version: 99 }));
expectThrow("non-numeric seed", () => deserializeScenario({ ...envelope, seed: "bad" }));
expectThrow("non-boolean paused", () => deserializeScenario({ ...envelope, paused: "yes" }));
expectThrow("missing preset", () => deserializeScenario({ ...envelope, preset: undefined }));

const slotBacking = new Map();
const slotStorage = {
  getItem(key) {
    return slotBacking.has(key) ? slotBacking.get(key) : null;
  },
  setItem(key, value) {
    slotBacking.set(key, String(value));
  },
};
const slotScenario = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, false, "Cloth drape")));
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
expectThrow("missing slot", () => loadSlot(slotStorage, "missing"));
expectThrow("blank slot name", () => saveSlot(slotStorage, "   ", slotScenario));
if (saveSlot(slotStorage, "__proto__", slotScenario) !== "__proto__") {
  throw new Error("saveSlot did not return the proto-named slot");
}
if (!listSlotNames(slotStorage).includes("__proto__")) {
  throw new Error("proto-named slot is not listed");
}
if (canonical(loadSlot(slotStorage, "__proto__")) !== canonical(slotScenario)) {
  throw new Error("loaded proto-named slot differs from the saved scenario");
}
slotStorage.setItem("physics-playground.slots", "{not json");
expectThrow("corrupt slot JSON", () => listSlotNames(slotStorage));
slotStorage.setItem("physics-playground.slots", "[]");
expectThrow("non-object slot data", () => listSlotNames(slotStorage));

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
if (replayed.recordedEvents.length !== record.events.length) {
  throw new Error(`replayed world kept ${replayed.recordedEvents.length} events`);
}
for (let index = 0; index < record.events.length; index += 1) {
  if (replayed.recordedEvents[index] === record.events[index]) {
    throw new Error(`replayed event ${index} is shared with the replay record`);
  }
}
const atTarget = replayWorld(record, 960, 540, 15);
const targetParticle = atTarget.particles.find((particle) => particle.id === replayParticle.id);
if (targetParticle === undefined || targetParticle.pinned) {
  throw new Error("event stamped at the target tick did not apply before replay returned");
}
if (atTarget.recordedEvents.length !== 2) {
  throw new Error(`replay at the target tick kept ${atTarget.recordedEvents.length} events`);
}
console.log("ok");
