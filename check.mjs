// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events and seeded presets.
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
const presetNames = ["opening", "cloth drape", "rope drop", "ball rain", "stack corner", "Stress"];
if (JSON.stringify(PRESETS.map((preset) => preset.name)) !== JSON.stringify(presetNames)) {
  throw new Error("preset names are wrong");
}
for (const preset of PRESETS) {
  const one = preset.build(createWorld(SEED, 960, 540));
  const two = preset.build(createWorld(SEED, 960, 540));
  if (one.particles.length !== two.particles.length || one.bodies.length !== two.bodies.length) {
    throw new Error(`preset ${preset.name} counts differ between two builds`);
  }
  if (JSON.stringify(snapshot(one)) !== JSON.stringify(snapshot(two))) {
    throw new Error(`preset ${preset.name} positions differ between two builds`);
  }
  if (JSON.stringify(ids(one)) !== JSON.stringify(ids(two))) {
    throw new Error(`preset ${preset.name} ids differ between two builds`);
  }
}
const stress = PRESETS.find((preset) => preset.name === "Stress").build(createWorld(SEED, 960, 540));
if (stress.bodies.length !== 2000 || stress.particles.length !== 0 || stress.constraints.length !== 0) {
  throw new Error("Stress preset counts are wrong");
}
const drape = PRESETS.find((preset) => preset.name === "cloth drape");
const drapedWorld = drape.build(createWorld(SEED, 960, 540));
const drapedZero = JSON.stringify(snapshot(drapedWorld));
for (let tick = 0; tick < 600; tick += 1) stepWorld(drapedWorld);
const rebuilt = drape.build(createWorld(SEED, 960, 540));
if (JSON.stringify(snapshot(rebuilt)) !== drapedZero) {
  throw new Error("reset did not reproduce cloth drape tick zero positions");
}
if (rebuilt.tick !== 0) throw new Error("rebuilt preset tick is not zero");
console.log("ok");
