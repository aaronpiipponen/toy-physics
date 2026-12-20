// Headless deterministic check for the world state, ids, presets, exact reset, outlines, the grab pull, recorded events and saved scenarios.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld } from "./js/world.js";
import {
  PRESETS,
  saveSlot,
  loadSlot,
  listSlotNames,
  scenarioToJson,
  scenarioFromJson,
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
for (const preset of PRESETS) {
  const left = createWorld(SEED, 960, 540);
  preset.build(left);
  const right = createWorld(SEED, 960, 540);
  preset.build(right);
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} built different positions`);
  }
}
const stress = PRESETS.find((preset) => preset.name === "Stress");
if (stress === undefined) throw new Error("Stress preset is missing");
const stressWorld = createWorld(SEED, 960, 540);
stress.build(stressWorld);
if (stressWorld.bodies.length !== 2000) {
  throw new Error(`Stress built ${stressWorld.bodies.length} bodies instead of 2000`);
}
const resetPreset = PRESETS.find((preset) => preset.name !== PRESETS[0].name);
const moved = createWorld(SEED, 960, 540);
resetPreset.build(moved);
const resetTickZero = snapshot(moved);
for (let tick = 0; tick < 600; tick += 1) stepWorld(moved);
const rebuilt = createWorld(SEED, 960, 540);
resetPreset.build(rebuilt);
if (
  rebuilt.tick !== 0 ||
  JSON.stringify(snapshot(rebuilt)) !== JSON.stringify(resetTickZero)
) {
  throw new Error(`reset did not reproduce the ${resetPreset.name} tick zero positions`);
}
const source = createWorld(SEED, 960, 540);
source.settings.gravityY = 500;
const looseParticle = source.particles.find((particle) => !particle.pinned);
recordEvent(source, { type: "pin", targetId: looseParticle.id });
source.grab = { target: source.bodies[0], point: { x: 0, y: 0 } };
const serialized = serializeWorld(source);
const restored = deserializeWorld(serialized);
if (JSON.stringify(serializeWorld(restored)) !== JSON.stringify(serialized)) {
  throw new Error("world serialization did not round trip");
}
if (restored.grab !== null) throw new Error("deserialized world kept a grab");
if (restored.recordedEvents.length !== 0) throw new Error("deserialized world kept recorded events");
if (restored.settings.gravityY !== 500) throw new Error("deserialized world lost its settings");
if (
  !restored.constraints.every(
    (constraint) =>
      restored.particles.includes(constraint.a) && restored.particles.includes(constraint.b),
  )
) {
  throw new Error("deserialized constraints do not point at the new particles");
}

const storage = (() => {
  const entries = new Map();
  return {
    getItem(key) {
      return entries.has(key) ? entries.get(key) : null;
    },
    setItem(key, value) {
      entries.set(key, String(value));
    },
    key(index) {
      return [...entries.keys()][index] ?? null;
    },
    get length() {
      return entries.size;
    },
  };
})();
saveSlot(storage, "slot one", source, true);
const fromSlot = loadSlot(storage, "slot one");
if (fromSlot.paused !== true) throw new Error("slot load lost the paused state");
if (JSON.stringify(serializeWorld(fromSlot.world)) !== JSON.stringify(serialized)) {
  throw new Error("slot load did not restore the saved world");
}
if (fromSlot.world.grab !== null) throw new Error("slot load kept a grab");
if (fromSlot.world.recordedEvents.length !== 0) throw new Error("slot load kept recorded events");
if (JSON.stringify(listSlotNames(storage)) !== JSON.stringify(["slot one"])) {
  throw new Error("slot listing did not return the saved name");
}

const json = scenarioToJson(source, false);
const imported = scenarioFromJson(json);
if (imported.paused !== false) throw new Error("JSON import lost the playing state");
if (JSON.stringify(serializeWorld(imported.world)) !== JSON.stringify(serialized)) {
  throw new Error("JSON import did not restore the saved world");
}
if (imported.world.grab !== null) throw new Error("JSON import kept a grab");
if (imported.world.recordedEvents.length !== 0) throw new Error("JSON import kept recorded events");

const badVersion = JSON.parse(json);
badVersion.version = 999;
let badVersionThrew = false;
try {
  scenarioFromJson(JSON.stringify(badVersion));
} catch (error) {
  badVersionThrew = error instanceof Error;
}
if (!badVersionThrew) throw new Error("an unsupported scenario version did not throw");
let badShapeThrew = false;
try {
  scenarioFromJson(JSON.stringify({ version: 1, paused: true, world: {} }));
} catch (error) {
  badShapeThrew = error instanceof Error;
}
if (!badShapeThrew) throw new Error("a malformed scenario shape did not throw");
console.log("ok");
