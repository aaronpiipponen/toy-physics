// Headless deterministic check for the opening world state, ids, outlines, cloth settle, seeded placement, the soft-body loop, rope ends, wind, per-kind overrides, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { makeRope } from "./js/cloth.js";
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
const kindPositions = (world, kind) =>
  world.particles.filter((particle) => particle.kind === kind).map((particle) => ({ ...particle.position }));
for (const kind of ["softBody", "rope"]) {
  if (JSON.stringify(kindPositions(first, kind)) !== JSON.stringify(kindPositions(second, kind))) {
    throw new Error(`${kind} positions differ between two builds of one seed`);
  }
}
const otherSeed = createWorld(SEED + 1, 960, 540);
for (const kind of ["softBody", "rope"]) {
  if (JSON.stringify(kindPositions(otherSeed, kind)) === JSON.stringify(kindPositions(first, kind))) {
    throw new Error(`${kind} positions did not change with the seed`);
  }
}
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

const loopWorld = createWorld(SEED, 960, 540);
const softParticles = loopWorld.particles.filter((particle) => particle.kind === "softBody");
if (softParticles.length !== 10) throw new Error(`soft-body loop has ${softParticles.length} particles instead of 10`);
const softConstraints = loopWorld.constraints.filter(
  (constraint) => constraint.a.kind === "softBody" && constraint.b.kind === "softBody",
);
if (softConstraints.length !== 10) {
  throw new Error(`soft-body loop has ${softConstraints.length} constraints instead of 10`);
}
for (const particle of softParticles) {
  const links = softConstraints.filter((constraint) => constraint.a === particle || constraint.b === particle).length;
  if (links !== 2) throw new Error(`soft-body particle ${particle.id} touches ${links} loop constraints instead of 2`);
}
const pinnedSoft = softParticles.filter((particle) => particle.pinned);
if (pinnedSoft.length !== 1) throw new Error(`soft-body loop has ${pinnedSoft.length} pinned particles instead of 1`);
const ropeParticles = loopWorld.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length !== 9) throw new Error(`rope has ${ropeParticles.length} particles instead of 9`);
const ropeConstraints = loopWorld.constraints.filter(
  (constraint) => constraint.a.kind === "rope" && constraint.b.kind === "rope",
);
if (ropeConstraints.length !== 8) throw new Error(`rope has ${ropeConstraints.length} constraints instead of 8`);
if (!ropeParticles[0].pinned) throw new Error("rope start particle is not pinned");
for (let index = 1; index < ropeParticles.length; index += 1) {
  if (ropeParticles[index].pinned) throw new Error(`rope particle ${index} is pinned instead of free`);
}
const endConstraintStart = loopWorld.constraints.length;
const endPinned = makeRope(loopWorld, { x: 600, y: 100 }, 3, 10, false, true);
if (endPinned.length !== 4) throw new Error(`end-pinned rope has ${endPinned.length} particles instead of 4`);
if (endPinned[0].pinned || endPinned[1].pinned || endPinned[2].pinned) {
  throw new Error("end-pinned rope pinned a non-end particle");
}
if (!endPinned[3].pinned) throw new Error("end-pinned rope did not pin its end particle");
const endConstraints = loopWorld.constraints.slice(endConstraintStart);
if (endConstraints.length !== 3) {
  throw new Error(`end-pinned rope added ${endConstraints.length} constraints instead of 3`);
}
for (const constraint of endConstraints) {
  if (constraint.rest !== 10) throw new Error(`end-pinned rope constraint rest is ${constraint.rest} instead of 10`);
}

const windy = createWorld(SEED, 960, 540);
windy.constraints = [];
windy.settings.kinds = {};
windy.settings.damping = 1;
windy.settings.gravityY = 0;
windy.settings.windX = 120;
windy.settings.windY = -60;
const blown = windy.particles.find((particle) => !particle.pinned);
const anchored = windy.particles.find((particle) => particle.pinned);
const blownStart = { ...blown.position };
const anchoredStart = { ...anchored.position };
stepWorld(windy);
if (!(blown.position.x > blownStart.x)) throw new Error("wind did not move an unpinned particle to larger x");
if (!(blown.position.y < blownStart.y)) throw new Error("wind did not move an unpinned particle to smaller y");
if (anchored.position.x !== anchoredStart.x || anchored.position.y !== anchoredStart.y) {
  throw new Error("wind moved a pinned particle");
}

const weightless = createWorld(SEED, 960, 540);
weightless.settings.windX = 0;
weightless.settings.windY = 0;
weightless.settings.kinds = { cloth: { gravityY: 0 }, softBody: { gravityY: 0 }, rope: { gravityY: 0 } };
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
damped.settings.windX = 0;
damped.settings.windY = 0;
damped.settings.kinds = { cloth: { gravityY: 0, damping: 0.5 } };
damped.constraints = [];
const moved = damped.particles.find((particle) => particle.kind === "cloth" && !particle.pinned);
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
