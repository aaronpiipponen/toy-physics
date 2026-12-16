// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, gravityForKind, dampingForKind } from "./js/world.js";
import { makeClothPatch } from "./js/cloth.js";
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

const pinnedWorld = createWorld(SEED, 960, 540);
const pinnedParticle = pinnedWorld.particles.find((particle) => particle.pinned);
const pinnedAt = { ...pinnedParticle.position };
for (let tick = 0; tick < 120; tick += 1) stepWorld(pinnedWorld);
if (pinnedParticle.position.x !== pinnedAt.x || pinnedParticle.position.y !== pinnedAt.y) {
  throw new Error("a pinned particle moved");
}

const drape = createWorld(SEED, 960, 540);
drape.particles = [];
drape.constraints = [];
drape.bodies = [];
makeClothPatch(drape, { x: 200, y: 20 }, 6, 4, 20);
for (let tick = 0; tick < 2400; tick += 1) stepWorld(drape);
let worstStretch = 0;
for (const constraint of drape.constraints) {
  const dx = constraint.b.position.x - constraint.a.position.x;
  const dy = constraint.b.position.y - constraint.a.position.y;
  const current = Math.sqrt(dx * dx + dy * dy);
  worstStretch = Math.max(worstStretch, Math.abs(current - constraint.rest) / constraint.rest);
}
if (worstStretch > 0.05) throw new Error(`draped cloth did not settle within tolerance: ${worstStretch}`);

const overrideWorld = createWorld(SEED, 960, 540);
overrideWorld.settings.kindGravity.cloth = 0;
overrideWorld.settings.kindDamping.cloth = 0.5;
if (gravityForKind(overrideWorld.settings, "cloth") !== 0) throw new Error("cloth gravity override was ignored");
if (gravityForKind(overrideWorld.settings, "rope") !== overrideWorld.settings.gravityY) {
  throw new Error("a kind without an override did not inherit world gravity");
}
if (dampingForKind(overrideWorld.settings, "cloth") !== 0.5) throw new Error("cloth damping override was ignored");
if (dampingForKind(overrideWorld.settings, "rope") !== overrideWorld.settings.damping) {
  throw new Error("a kind without an override did not inherit world damping");
}
overrideWorld.particles = [];
overrideWorld.constraints = [];
overrideWorld.bodies = [];
const clothPatch = makeClothPatch(overrideWorld, { x: 200, y: 100 }, 3, 2, 20);
for (const particle of clothPatch) particle.pinned = false;
const clothY = clothPatch.map((particle) => particle.position.y);
for (let tick = 0; tick < 30; tick += 1) stepWorld(overrideWorld);
for (let index = 0; index < clothPatch.length; index += 1) {
  if (Math.abs(clothPatch[index].position.y - clothY[index]) > 1e-9) {
    throw new Error("zero gravity override did not stop the cloth particle from falling");
  }
}
console.log("ok");
