// Headless deterministic check for the opening world state, ids, outlines, cloth settle, soft body, rope, seeded placement, pin, per-kind override, wind, the grab pull and recorded events.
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
const start = snapshot(first);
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

for (let index = 0; index < first.particles.length; index += 1) {
  const particle = first.particles[index];
  if (!particle.pinned) continue;
  if (JSON.stringify(particle.position) !== JSON.stringify(start.particles[index])) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const current = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(current - constraint.rest) > 2) {
    throw new Error(`constraint length ${current} is outside 2 pixels of rest ${constraint.rest}`);
  }
}

const soft = first.particles.filter((particle) => particle.kind === "soft");
const rope = first.particles.filter((particle) => particle.kind === "rope");
if (soft.length !== 8) throw new Error(`expected 8 soft-body particles, found ${soft.length}`);
if (rope.length !== 8) throw new Error(`expected 8 rope particles, found ${rope.length}`);
const hasConstraint = (a, b) =>
  first.constraints.some(
    (constraint) =>
      (constraint.a === a && constraint.b === b) || (constraint.a === b && constraint.b === a),
  );
for (let index = 0; index < 8; index += 1) {
  if (!hasConstraint(soft[index], soft[(index + 1) % 8])) {
    throw new Error(`soft-body ring constraint ${index} is missing`);
  }
  if (!hasConstraint(soft[index], soft[(index + 2) % 8])) {
    throw new Error(`soft-body brace constraint ${index} is missing`);
  }
}
for (let index = 0; index < 7; index += 1) {
  if (!hasConstraint(rope[index], rope[index + 1])) {
    throw new Error(`rope chain constraint ${index} is missing`);
  }
}
const pinnedSoft = soft.filter((particle) => particle.pinned);
if (pinnedSoft.length !== 1) throw new Error(`expected one pinned soft-body particle, found ${pinnedSoft.length}`);
if (!rope[0].pinned) throw new Error("rope start end is not pinned");
for (const particle of rope.slice(1)) {
  if (particle.pinned) throw new Error(`rope particle ${particle.id} is pinned`);
}

const otherSeed = createWorld(SEED + 1, 960, 540);
const seededIndices = first.particles
  .map((particle, index) => (particle.kind === "soft" || particle.kind === "rope" ? index : -1))
  .filter((index) => index >= 0);
if (seededIndices.length === 0) throw new Error("the opening state has no seeded soft-body or rope particles");
const seededMoved = seededIndices.some(
  (index) =>
    JSON.stringify(start.particles[index]) !== JSON.stringify(otherSeed.particles[index].position),
);
if (!seededMoved) throw new Error("seeded soft-body and rope placement matched an adjacent seed");

function windDeltas(direction, strength) {
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.wind = { direction, strength };
  world.constraints = [];
  const before = snapshot(world);
  stepWorld(world);
  return world.particles.map((particle, index) => ({
    pinned: particle.pinned,
    dx: particle.position.x - before.particles[index].x,
    dy: particle.position.y - before.particles[index].y,
  }));
}

for (const [direction, axis, otherAxis] of [
  [0, "x", "y"],
  [Math.PI / 2, "y", "x"],
]) {
  const slow = windDeltas(direction, 1000);
  const fast = windDeltas(direction, 2000);
  const reference = slow.find((particle) => !particle.pinned);
  if (reference === undefined) throw new Error("wind check has no unpinned particle");
  const axisDelta = reference[`d${axis}`];
  if (!(axisDelta > 0)) throw new Error(`wind along ${axis} did not push particles forward`);
  for (let index = 0; index < slow.length; index += 1) {
    if (slow[index].pinned) continue;
    const delta = slow[index][`d${axis}`];
    const fastDelta = fast[index][`d${axis}`];
    if (Math.abs(delta - axisDelta) > 1e-9) {
      throw new Error(`wind delta along ${axis} differs between particles at index ${index}`);
    }
    if (Math.abs(fastDelta - delta * 2) > 1e-9) {
      throw new Error(`wind strength did not double the delta along ${axis} at index ${index}`);
    }
    if (Math.abs(slow[index][`d${otherAxis}`]) > 1e-9 || Math.abs(fast[index][`d${otherAxis}`]) > 1e-9) {
      throw new Error(`wind leaked into ${otherAxis} at index ${index}`);
    }
  }
}

const overridden = createWorld(SEED, 960, 540);
overridden.settings.kinds.cloth = { gravityY: 0 };
overridden.settings.wind = { direction: 0, strength: 0 };
const clothStart = snapshot(overridden);
const clothParticles = overridden.particles.filter((particle) => particle.kind === "cloth");
if (!clothParticles.some((particle) => !particle.pinned)) throw new Error("override check has no unpinned cloth particle");
stepWorld(overridden);
if (overridden.settings.gravityY !== 900) throw new Error("cloth gravity override changed the world gravityY");
for (const particle of clothParticles) {
  const index = overridden.particles.indexOf(particle);
  if (JSON.stringify(particle.position) !== JSON.stringify(clothStart.particles[index])) {
    throw new Error(`cloth particle ${particle.id} moved under a zero gravity override`);
  }
}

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
