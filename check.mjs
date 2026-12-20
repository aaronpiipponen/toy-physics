// Headless deterministic check for the opening world state, ids, outlines, cloth settle, per-kind overrides, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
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
const pinnedAtZero = { ...first.particles.find((particle) => particle.pinned).position };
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
const pinnedAtEnd = first.particles.find((particle) => particle.pinned);
if (pinnedAtEnd.position.x !== pinnedAtZero.x || pinnedAtEnd.position.y !== pinnedAtZero.y) {
  throw new Error("a pinned particle moved from its tick-zero position");
}
for (const constraint of first.constraints) {
  const length = Math.hypot(
    constraint.b.position.x - constraint.a.position.x,
    constraint.b.position.y - constraint.a.position.y,
  );
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} is more than 2 from rest ${constraint.rest}`);
  }
}

const weightless = createWorld(SEED, 960, 540);
weightless.settings.kinds = { cloth: { gravityY: 0 } };
const zeroPositions = weightless.particles.map((particle) => ({ ...particle.position }));
stepWorld(weightless);
for (let index = 0; index < weightless.particles.length; index += 1) {
  const position = weightless.particles[index].position;
  if (position.x !== zeroPositions[index].x || position.y !== zeroPositions[index].y) {
    throw new Error(`gravity override did not hold particle ${index} at its tick-zero position`);
  }
}
if (weightless.settings.gravityY !== 900) throw new Error("gravity override changed the world gravity value");

const damped = createWorld(SEED, 960, 540);
damped.settings.kinds = { cloth: { gravityY: 0, damping: 0.5 } };
damped.constraints = [];
const moved = damped.particles.find((particle) => !particle.pinned);
moved.previous.x = moved.position.x - 1;
moved.previous.y = moved.position.y;
const startX = moved.position.x;
const startY = moved.position.y;
stepWorld(damped);
if (Math.abs(moved.position.x - startX - 0.75) > 1e-9) {
  throw new Error(`damping override moved the particle by ${moved.position.x - startX} instead of 0.75`);
}
if (Math.abs(moved.position.y - startY) > 1e-9) {
  throw new Error("damping override moved the particle on y under zero gravity");
}
if (damped.settings.damping !== 0.99) throw new Error("damping override changed the world damping value");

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
