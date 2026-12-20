// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events and the seeded presets.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { PRESETS } from "./js/scenarios.js";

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

const presetNames = PRESETS.map((preset) => preset.name);
if (PRESETS.length !== 6 || new Set(presetNames).size !== PRESETS.length) {
  throw new Error("presets are not six uniquely named entries");
}
if (PRESETS[0].name !== "Opening") throw new Error("the opening preset is not first");
if (!presetNames.includes("Stress")) throw new Error("the Stress preset is missing");

function buildPreset(preset, width, height) {
  const world = createWorld(SEED, width, height);
  preset.build(world);
  return world;
}

for (const preset of PRESETS) {
  const left = buildPreset(preset, 960, 540);
  const right = buildPreset(preset, 960, 540);
  if (left.particles.length + left.bodies.length === 0) {
    throw new Error(`preset ${preset.name} built an empty scene`);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} positions differ between two builds`);
  }
}

const stress = buildPreset(PRESETS.find((preset) => preset.name === "Stress"), 960, 540);
if (stress.bodies.length !== 2000) throw new Error(`Stress built ${stress.bodies.length} bodies`);

const resetPreset = PRESETS.find((preset) => preset.name === "Cloth drape");
const built = buildPreset(resetPreset, 960, 540);
const tickZero = snapshot(built);
for (let tick = 0; tick < 600; tick += 1) stepWorld(built);
const rebuilt = buildPreset(resetPreset, 960, 540);
if (rebuilt.tick !== 0) throw new Error("a rebuilt preset did not start at tick zero");
if (JSON.stringify(tickZero) !== JSON.stringify(snapshot(rebuilt))) {
  throw new Error("a rebuild after 600 ticks differs from the preset tick zero positions");
}
console.log("ok");
