// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";
import "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const openingTickZero = first.particles.map((particle) => ({ ...particle.position }));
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
// The assertion blocks in this region are independent and merge-ready.
// Each block reads only the opening worlds it captures or builds, and
// keeps its own internal order.
// Opening particle ids are distinct, increasing in creation order, and below nextId.
{
  const world = createWorld(SEED, 960, 540);
  const ids = world.particles.map((particle) => particle.id);
  if (new Set(ids).size !== ids.length) throw new Error(`opening particle ids are not distinct: ${ids.join(", ")}`);
  for (let index = 1; index < ids.length; index += 1) {
    if (!(ids[index] > ids[index - 1])) throw new Error(`opening particle ids do not increase: ${ids.join(", ")}`);
  }
  for (const id of ids) {
    if (!(id < world.nextId)) throw new Error(`opening particle id ${id} is not below nextId ${world.nextId}`);
  }
  const softId = world.nextId;
  const soft = makeSoftBody(world, { x: 100, y: 100 }, 10, 3);
  if (soft[0].id !== softId) throw new Error(`made soft particle id ${soft[0].id} differs from expected id ${softId}`);
  const ropeId = world.nextId;
  const rope = makeRope(world, { x: 200, y: 100 }, 2, 10, true);
  if (rope[0].id !== ropeId) throw new Error(`made rope particle id ${rope[0].id} differs from expected id ${ropeId}`);
}
const softParticles = first.particles.filter((particle) => particle.kind === "soft");
if (softParticles.length !== 10) {
  throw new Error(`soft particle count ${softParticles.length} differs from expected count 10`);
}
const ropeParticles = first.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length !== 8) {
  throw new Error(`rope particle count ${ropeParticles.length} differs from expected count 8`);
}
const pinnedRopeParticles = ropeParticles.filter((particle) => particle.pinned);
if (pinnedRopeParticles.length !== 1) {
  throw new Error(`pinned rope particle count ${pinnedRopeParticles.length} differs from expected count 1`);
}
if (first.constraints.length !== 188) {
  throw new Error(`opening constraint count ${first.constraints.length} differs from expected count 188`);
}
if (first.particles.length !== 118) {
  throw new Error(`opening particle count ${first.particles.length} differs from expected count 118`);
}
const firstSoft = softParticles[0];
const lastSoft = softParticles[softParticles.length - 1];
const closingConstraint = first.constraints.some(
  (constraint) =>
    (constraint.a === firstSoft && constraint.b === lastSoft) ||
    (constraint.a === lastSoft && constraint.b === firstSoft),
);
if (!closingConstraint) {
  throw new Error("soft particles first and last carry no closing constraint");
}
for (let index = 0; index < first.particles.length; index += 1) {
  if (!first.particles[index].pinned) continue;
  if (JSON.stringify(first.particles[index].position) !== JSON.stringify(openingTickZero[index])) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const dx = constraint.b.position.x - constraint.a.position.x;
  const dy = constraint.b.position.y - constraint.a.position.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} differs from rest length ${constraint.rest} by more than 2 pixels`);
  }
}
const overridden = createWorld(SEED, 960, 540);
const beforeOverride = overridden.particles.map((particle) => ({ ...particle.position }));
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.windX = 0;
stepWorld(overridden);
if (overridden.settings.gravityY !== first.settings.gravityY) {
  throw new Error("cloth gravity override changed the world gravity value");
}
for (let index = 0; index < overridden.particles.length; index += 1) {
  const particle = overridden.particles[index];
  if (particle.kind !== "cloth") continue;
  if (JSON.stringify(particle.position) !== JSON.stringify(beforeOverride[index])) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
  }
}
{
  const dampingWorld = createWorld(SEED, 960, 540);
  dampingWorld.settings.kinds = { cloth: { gravityY: 0, damping: 0 } };
  dampingWorld.settings.windX = 0;
  const dampingTarget = dampingWorld.particles.find((particle) => particle.kind === "cloth" && particle.pinned === false);
  const dampingX = dampingTarget.position.x;
  const dampingY = dampingTarget.position.y;
  dampingTarget.previous.x = dampingX - 10;
  dampingTarget.previous.y = dampingY;
  stepWorld(dampingWorld);
  if (dampingTarget.position.x !== dampingX || dampingTarget.position.y !== dampingY) {
    throw new Error(`cloth particle with a zero damping override moved from ${dampingX}, ${dampingY} to ${dampingTarget.position.x}, ${dampingTarget.position.y}`);
  }
}
{
  const windWorld = createWorld(SEED, 960, 540);
  windWorld.settings.gravityY = 0;
  windWorld.settings.windX = 120;
  const windTarget = windWorld.particles.find((particle) => particle.pinned === false);
  windWorld.constraints = windWorld.constraints.filter((constraint) => constraint.a !== windTarget && constraint.b !== windTarget);
  const windXBefore = windTarget.position.x;
  stepWorld(windWorld);
  if (!(windTarget.position.x > windXBefore)) {
    throw new Error(`free particle position.x ${windTarget.position.x} did not pass wind start ${windXBefore} under positive windX 120`);
  }
}
{
  const clampWorld = createWorld(SEED, 960, 540);
  clampWorld.settings.windX = 0;
  const clampTarget = clampWorld.particles.find((particle) => particle.pinned === false);
  clampWorld.constraints = clampWorld.constraints.filter((constraint) => constraint.a !== clampTarget && constraint.b !== clampTarget);
  clampTarget.position.x = clampWorld.width + 50;
  clampTarget.position.y = clampWorld.height + 50;
  clampTarget.previous.x = clampTarget.position.x;
  clampTarget.previous.y = clampTarget.position.y;
  stepWorld(clampWorld);
  if (clampTarget.position.x !== clampWorld.width || clampTarget.position.y !== clampWorld.height || clampTarget.previous.x !== clampWorld.width || clampTarget.previous.y !== clampWorld.height) {
    throw new Error(`particle beyond the right wall and floor clamped to ${clampTarget.position.x}, ${clampTarget.position.y} differs from expected ${clampWorld.width}, ${clampWorld.height}`);
  }
  clampTarget.position.x = -50;
  clampTarget.position.y = 100;
  clampTarget.previous.x = clampTarget.position.x;
  clampTarget.previous.y = clampTarget.position.y;
  stepWorld(clampWorld);
  if (clampTarget.position.x !== 0 || clampTarget.previous.x !== 0) {
    throw new Error(`particle beyond the left wall clamped to ${clampTarget.position.x} differs from expected 0`);
  }
}
{
  const torn = createWorld(SEED, 960, 540);
  const ropeParticlesInTorn = torn.particles.filter((particle) => particle.kind === "rope");
  const tornParticle = ropeParticlesInTorn[ropeParticlesInTorn.length - 1];
  const tornCount = torn.constraints.length;
  tornParticle.position.x += 200;
  tornParticle.previous.x = tornParticle.position.x;
  stepWorld(torn);
  const tornRemaining = torn.constraints.some(
    (constraint) => constraint.a === tornParticle || constraint.b === tornParticle,
  );
  if (tornRemaining || torn.constraints.length !== tornCount - 1) {
    throw new Error(`torn constraint count ${torn.constraints.length} differs from expected count ${tornCount - 1} or a torn constraint remains`);
  }
}
{
  const pinWorld = createWorld(SEED, 960, 540);
  const pinParticleTarget = pinWorld.particles.find((particle) => particle.kind === "rope" && particle.pinned === false);
  const pinX = pinParticleTarget.position.x;
  const pinY = pinParticleTarget.position.y;
  pinParticle(pinWorld, pinParticleTarget);
  stepWorld(pinWorld);
  if (pinParticleTarget.position.x !== pinX || pinParticleTarget.position.y !== pinY) {
    throw new Error(`pinned particle moved from ${pinX}, ${pinY} to ${pinParticleTarget.position.x}, ${pinParticleTarget.position.y}`);
  }
  unpinParticle(pinWorld, pinParticleTarget);
  stepWorld(pinWorld);
  if (pinParticleTarget.position.y === pinY) {
    throw new Error(`unpinned particle position.y equals the recorded value ${pinY}`);
  }
}
console.log("ok");
