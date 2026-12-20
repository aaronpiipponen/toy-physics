// Headless deterministic check for the opening world, ids, outlines, the grab pull, recorded events,
// pinned particles, constraint settle and kind overrides.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { distance } from "./js/vec2.js";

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
const pinnedAtStart = first.particles
  .filter((particle) => particle.pinned)
  .map((particle) => ({ id: particle.id, position: { ...particle.position } }));
if (pinnedAtStart.length === 0) throw new Error("opening world has no pinned particle");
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
for (const start of pinnedAtStart) {
  const particle = first.particles.find((candidate) => candidate.id === start.id);
  if (particle.position.x !== start.position.x || particle.position.y !== start.position.y) {
    throw new Error(`pinned particle ${start.id} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
  if (stretch > 2) throw new Error(`constraint stretched ${stretch} pixels from its rest length at tick ${first.tick}`);
}
const overridden = createWorld(SEED, 960, 540);
const clothParticles = overridden.particles.filter((particle) => particle.kind === "cloth");
if (clothParticles.length === 0 || clothParticles.length !== overridden.particles.length) {
  throw new Error("opening particles do not all carry kind cloth");
}
const clothAtStart = clothParticles.map((particle) => ({ id: particle.id, position: { ...particle.position } }));
const worldGravity = overridden.settings.gravityY;
overridden.settings.kinds = { cloth: { gravityY: 0 } };
stepWorld(overridden);
if (overridden.settings.gravityY !== worldGravity) throw new Error("kind override changed the world gravity");
for (const start of clothAtStart) {
  const particle = overridden.particles.find((candidate) => candidate.id === start.id);
  if (particle.position.x !== start.position.x || particle.position.y !== start.position.y) {
    throw new Error(`cloth particle ${start.id} moved under a zero gravity override`);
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
console.log("ok");
