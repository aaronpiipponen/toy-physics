// Headless deterministic check for the opening world state, ids, cloth drape and settle, per-kind overrides, the soft-body loop, the rope, wind, outlines, the grab pull, recorded events, tearing and pinning.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { distance } from "./js/vec2.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";

const settleTolerance = 2;
const settleMotionTolerance = 0.05;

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
const pinnedAtZero = first.particles.filter((particle) => particle.pinned).map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
if (pinnedAtZero.length === 0) throw new Error("opening state has no pinned particles");
const openingConstraintCount = first.constraints.length;
const freeClothAtZero = first.particles
  .filter((particle) => particle.kind === "cloth" && !particle.pinned)
  .map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
for (let tick = 0; tick < 599; tick += 1) {
  stepWorld(first);
  stepWorld(second);
}
const clothAt599 = first.particles
  .filter((particle) => particle.kind === "cloth")
  .map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
stepWorld(first);
stepWorld(second);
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
for (const start of pinnedAtZero) {
  const particle = first.particles.find((item) => item.id === start.id);
  if (particle.position.x !== start.x || particle.position.y !== start.y) {
    throw new Error(`pinned particle ${start.id} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const length = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(length - constraint.rest) > settleTolerance) {
    throw new Error(`constraint ${constraint.a.id}-${constraint.b.id} rests at ${length.toFixed(2)} against ${constraint.rest.toFixed(2)}`);
  }
}
if (first.constraints.length !== openingConstraintCount || second.constraints.length !== openingConstraintCount) {
  throw new Error("opening constraints tore under the default stretch limit");
}
for (const start of freeClothAtZero) {
  const particle = first.particles.find((item) => item.id === start.id);
  const moved = Math.hypot(particle.position.x - start.x, particle.position.y - start.y);
  if (!(moved > 1)) {
    throw new Error(`free cloth particle ${start.id} moved ${moved.toFixed(3)} px from its tick-zero position`);
  }
}
for (const start of clothAt599) {
  const particle = first.particles.find((item) => item.id === start.id);
  const moved = Math.hypot(particle.position.x - start.x, particle.position.y - start.y);
  if (!(moved <= settleMotionTolerance)) {
    throw new Error(`cloth particle ${start.id} moved ${moved.toFixed(4)} px over the final tick`);
  }
}
const tearing = createWorld(SEED, 960, 540);
tearing.settings.wind = { x: 0, y: 0 };
tearing.settings.gravityY = 0;
const tearingRope = tearing.particles.filter((particle) => particle.kind === "rope");
const prior = tearingRope[tearingRope.length - 2];
const last = tearingRope[tearingRope.length - 1];
const tornConstraint = tearing.constraints.find((constraint) => constraint.a === prior && constraint.b === last);
if (tornConstraint === undefined) throw new Error("rope does not hold its last chain constraint");
const tearingBefore = tearing.constraints.length;
last.position.x = prior.position.x + tornConstraint.rest * tearing.settings.stretchLimit + 1;
stepWorld(tearing);
if (tearing.constraints.length !== tearingBefore - 1 || tearing.constraints.includes(tornConstraint)) {
  throw new Error("step did not tear exactly the overstretched rope constraint");
}
const fragile = createWorld(SEED, 960, 540);
fragile.settings.stretchLimit = 0.5;
stepWorld(fragile);
if (fragile.constraints.length !== 0) {
  throw new Error("a 0.5 stretch limit did not tear every opening constraint");
}
const softParticles = first.particles.filter((particle) => particle.kind === "soft");
if (softParticles.length !== 12) throw new Error("soft-body loop does not hold 12 particles");
const softConstraints = first.constraints.filter(
  (constraint) => constraint.a.kind === "soft" && constraint.b.kind === "soft",
);
if (softConstraints.length !== 12) throw new Error("soft-body loop does not hold 12 loop constraints");
for (const particle of softParticles) {
  const degree = softConstraints.filter(
    (constraint) => constraint.a === particle || constraint.b === particle,
  ).length;
  if (degree !== 2) throw new Error(`soft particle ${particle.id} sits in ${degree} soft constraints`);
  if (particle.pinned) throw new Error(`soft particle ${particle.id} is pinned`);
}
const ropeParticles = first.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length !== 13) throw new Error("rope does not hold 13 particles");
const ropeConstraints = first.constraints.filter(
  (constraint) => constraint.a.kind === "rope" && constraint.b.kind === "rope",
);
if (ropeConstraints.length !== 12) throw new Error("rope does not hold 12 chain constraints");
if (ropeParticles.filter((particle) => particle.pinned).length !== 1 || !ropeParticles[0].pinned) {
  throw new Error("rope does not pin exactly its first particle");
}
if (ropeParticles[ropeParticles.length - 1].pinned) throw new Error("rope pins its last particle");
const windWorld = createWorld(SEED, 960, 540);
windWorld.settings.gravityY = 0;
windWorld.settings.wind = { x: 200, y: 0 };
const soft = windWorld.particles.find((particle) => particle.kind === "soft");
const zero = { x: soft.position.x, y: soft.position.y };
stepWorld(windWorld);
if (!(soft.position.x > zero.x)) throw new Error("wind did not move a free soft-body particle along its direction");
if (Math.abs(soft.position.y - zero.y) > 0.01) {
  throw new Error("wind moved a free soft-body particle across its direction");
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
const pinTargets = ["cloth", "soft", "rope"].map((kind) =>
  pinned.particles.find((particle) => particle.kind === kind && !particle.pinned),
);
if (pinTargets.some((target) => target === undefined)) {
  throw new Error("opening state has no unpinned particle of some kind");
}
for (const target of pinTargets) {
  recordEvent(pinned, { type: "pin", targetId: target.id });
  if (!target.pinned) throw new Error(`pin event did not pin ${target.kind} particle ${target.id}`);
}
if (
  pinned.recordedEvents.length !== pinTargets.length ||
  pinned.recordedEvents.some((event) => event.tick !== 0)
) {
  throw new Error("pin events were not recorded once per target at tick zero");
}
const held = pinTargets.map((target) => ({ x: target.position.x, y: target.position.y }));
stepWorld(pinned);
pinTargets.forEach((target, index) => {
  if (target.position.x !== held[index].x || target.position.y !== held[index].y) {
    throw new Error(`pinned ${target.kind} particle ${target.id} moved from its held position`);
  }
});
for (const target of pinTargets) {
  applyEvent(pinned, { tick: 0, type: "unpin", targetId: target.id });
  if (target.pinned) throw new Error(`unpin event did not unpin ${target.kind} particle ${target.id}`);
}
stepWorld(pinned);
pinTargets.forEach((target, index) => {
  if (target.position.x === held[index].x && target.position.y === held[index].y) {
    throw new Error(`unpinned ${target.kind} particle ${target.id} did not integrate again`);
  }
});
let unknownThrew = false;
try {
  applyEvent(pinned, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");

const overridden = createWorld(SEED, 960, 540);
const worldGravity = overridden.settings.gravityY;
overridden.settings.kinds.cloth = { gravityY: 0 };
overridden.settings.wind = { x: 0, y: 0 };
const clothAtZero = overridden.particles
  .filter((particle) => particle.kind === "cloth")
  .map((particle) => ({ x: particle.position.x, y: particle.position.y }));
if (clothAtZero.length === 0) throw new Error("opening state has no cloth particles");
stepWorld(overridden);
if (overridden.settings.gravityY !== worldGravity) throw new Error("cloth gravity override rewrote the world gravity");
const clothAfter = overridden.particles.filter((particle) => particle.kind === "cloth");
for (let index = 0; index < clothAtZero.length; index += 1) {
  if (clothAfter[index].position.x !== clothAtZero[index].x || clothAfter[index].position.y !== clothAtZero[index].y) {
    throw new Error(`cloth particle ${index} moved under a zero cloth gravity override`);
  }
}
console.log("ok");
