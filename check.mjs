// Headless deterministic check for the opening world state, ids, outlines, cloth drape and settle, constraint tearing, soft body, rope, seeded placement, per-kind pin and unpin, per-kind override, wind, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT, SUBSTEPS } from "./js/world.js";
import { makeClothPatch, makeSoftBody, makeRope, unpinParticle } from "./js/cloth.js";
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
if (first.bodies.length !== 3 || first.particles.length !== 124 || first.constraints.length !== 209) {
  throw new Error(
    `opening state counts differ from 3 bodies, 124 particles and 209 constraints: ${first.bodies.length}, ${first.particles.length}, ${first.constraints.length}`,
  );
}
for (let row = 0; row < 6; row += 1) {
  for (let column = 0; column < 10; column += 1) {
    const particle = first.particles[column + row * 10];
    if (
      particle.kind !== "cloth" ||
      JSON.stringify(particle.position) !== JSON.stringify({ x: 120 + column * 28, y: 60 + row * 28 }) ||
      particle.pinned !== (row === 0)
    ) {
      throw new Error(`first cloth patch particle at row ${row} column ${column} does not match the layout`);
    }
  }
  for (let column = 0; column < 8; column += 1) {
    const particle = first.particles[60 + column + row * 8];
    if (
      particle.kind !== "cloth" ||
      JSON.stringify(particle.position) !== JSON.stringify({ x: 120 + column * 28, y: 260 + row * 28 }) ||
      particle.pinned !== (row === 0)
    ) {
      throw new Error(`second cloth patch particle at row ${row} column ${column} does not match the layout`);
    }
  }
}
if (!(first.particles[60].position.y > first.particles[50].position.y)) {
  throw new Error("second cloth patch does not hang below the first patch");
}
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
const hasConstraintIn = (constraints, a, b) =>
  constraints.some(
    (constraint) =>
      (constraint.a === a && constraint.b === b) || (constraint.a === b && constraint.b === a),
  );
for (let index = 0; index < 8; index += 1) {
  if (!hasConstraintIn(first.constraints, soft[index], soft[(index + 1) % 8])) {
    throw new Error(`soft-body ring constraint ${index} is missing`);
  }
  if (!hasConstraintIn(first.constraints, soft[index], soft[(index + 2) % 8])) {
    throw new Error(`soft-body brace constraint ${index} is missing`);
  }
}
for (let index = 0; index < 7; index += 1) {
  if (!hasConstraintIn(first.constraints, rope[index], rope[index + 1])) {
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

const drape = createWorld(SEED, 960, 540);
drape.particles = [];
drape.constraints = [];
drape.bodies = [];
drape.settings.wind = { direction: 0, strength: 0 };
const drapePatch = makeClothPatch(drape, { x: 200, y: 100 }, 8, 5, 28);
for (let index = 1; index < 8; index += 1) {
  unpinParticle(drape, drapePatch[index]);
}
const drapeCorner = { ...drapePatch[0].position };
for (let tick = 0; tick < 1199; tick += 1) stepWorld(drape);
const drapePrevious = snapshot(drape);
stepWorld(drape);
for (let index = 1; index < drapePatch.length; index += 1) {
  const moved = distance(drapePatch[index].position, drapePrevious.particles[index]);
  if (moved >= 0.01) {
    throw new Error(`drape particle ${drapePatch[index].id} moved ${moved} pixels between ticks 1199 and 1200`);
  }
}
for (const constraint of drape.constraints) {
  const current = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(current - constraint.rest) > 0.2) {
    throw new Error(`drape constraint length ${current} is outside 0.2 pixels of rest ${constraint.rest}`);
  }
}
if (drape.constraints.length !== 67) {
  throw new Error(`expected 67 drape constraints, found ${drape.constraints.length}`);
}
if (JSON.stringify(drapePatch[0].position) !== JSON.stringify(drapeCorner)) {
  throw new Error("pinned drape corner moved from its tick zero position");
}
const lowestDrape = drapePatch.reduce((lowest, particle) =>
  particle.position.y > lowest.position.y ? particle : lowest,
);
if (!(lowestDrape.position.y > 300)) {
  throw new Error(`drape lowest particle settled at y ${lowestDrape.position.y}`);
}

const tearing = createWorld(SEED, 960, 540);
tearing.particles = [];
tearing.constraints = [];
tearing.bodies = [];
tearing.settings.gravityY = 0;
tearing.settings.wind = { direction: 0, strength: 0 };
tearing.settings.stretchLimit = 2;
const tornRope = makeRope(tearing, { x: 100, y: 100 }, 2, 10, true, false);
tornRope[1].position = { x: 100, y: 130 };
tornRope[1].previous = { x: 100, y: 130 };
const keptRope = makeRope(tearing, { x: 300, y: 100 }, 2, 10, true, false);
keptRope[1].position = { x: 300, y: 115 };
keptRope[1].previous = { x: 300, y: 115 };
const tornPatch = makeClothPatch(tearing, { x: 400, y: 100 }, 2, 2, 20);
tornPatch[3].position = { x: 460, y: 120 };
tornPatch[3].previous = { x: 460, y: 120 };
const tornSoft = makeSoftBody(tearing, { x: 700, y: 150 }, 30, 8);
tornSoft[0].position = { x: 800, y: 150 };
tornSoft[0].previous = { x: 800, y: 150 };
const pinnedRope = makeRope(tearing, { x: 100, y: 300 }, 2, 10, true, true);
if (!pinnedRope.every((particle) => particle.pinned)) {
  throw new Error("both-pinned rope fixture is not fully pinned");
}
pinnedRope[1].position = { x: 100, y: 330 };
pinnedRope[1].previous = { x: 100, y: 330 };
stepWorld(tearing);
if (tearing.constraints.length !== 15) {
  throw new Error(`expected 15 constraints after tearing, found ${tearing.constraints.length}`);
}
if (hasConstraintIn(tearing.constraints, tornRope[0], tornRope[1])) {
  throw new Error("stretched rope constraint did not tear");
}
if (hasConstraintIn(tearing.constraints, pinnedRope[0], pinnedRope[1])) {
  throw new Error("stretched both-pinned rope constraint did not tear");
}
if (
  hasConstraintIn(tearing.constraints, tornPatch[2], tornPatch[3]) ||
  hasConstraintIn(tearing.constraints, tornPatch[1], tornPatch[3])
) {
  throw new Error("stretched cloth-patch constraint did not tear");
}
if (tearing.constraints.some((constraint) => constraint.a === tornSoft[0] || constraint.b === tornSoft[0])) {
  throw new Error("stretched soft-body constraint did not tear");
}
const remainingSoft = tearing.constraints.filter(
  (constraint) => constraint.a.kind === "soft" && constraint.b.kind === "soft",
);
if (remainingSoft.length !== 12) {
  throw new Error(`expected 12 remaining soft-body constraints, found ${remainingSoft.length}`);
}
const keptConstraint = tearing.constraints.find(
  (constraint) =>
    (constraint.a === keptRope[0] && constraint.b === keptRope[1]) ||
    (constraint.a === keptRope[1] && constraint.b === keptRope[0]),
);
if (keptConstraint === undefined) throw new Error("unstretched rope constraint tore");
if (
  !hasConstraintIn(tearing.constraints, tornPatch[0], tornPatch[1]) ||
  !hasConstraintIn(tearing.constraints, tornPatch[0], tornPatch[2])
) {
  throw new Error("cloth-patch constraint at rest length 20 tore");
}
for (const constraint of tearing.constraints) {
  const current = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(current - constraint.rest) > 1e-6) {
    throw new Error(
      `remaining ${constraint.a.kind} constraint length ${current} is outside 1e-6 of rest ${constraint.rest}`,
    );
  }
}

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
  const windDeltaPinned = slow.some((particle) => particle.pinned);
  if (!windDeltaPinned) throw new Error("wind check has no pinned particle");
  for (let index = 0; index < slow.length; index += 1) {
    if (slow[index].pinned) {
      if (
        Math.abs(slow[index].dx) > 1e-9 ||
        Math.abs(slow[index].dy) > 1e-9 ||
        Math.abs(fast[index].dx) > 1e-9 ||
        Math.abs(fast[index].dy) > 1e-9
      ) {
        throw new Error(`wind leaked into pinned particle at index ${index}`);
      }
      continue;
    }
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

const damped = createWorld(SEED, 960, 540);
damped.settings.wind = { direction: 0, strength: 0 };
damped.settings.kinds.cloth = { damping: 0 };
damped.constraints = [];
const dampedCloth = damped.particles.find((particle) => particle.kind === "cloth" && !particle.pinned);
const dampedRope = damped.particles.find((particle) => particle.kind === "rope" && !particle.pinned);
if (dampedCloth === undefined || dampedRope === undefined) {
  throw new Error("damping override check has no unpinned cloth or rope particle");
}
const clothOrigin = { ...dampedCloth.position };
const ropeOrigin = { ...dampedRope.position };
dampedCloth.previous = { x: dampedCloth.position.x - 10, y: dampedCloth.position.y };
dampedRope.previous = { x: dampedRope.position.x - 10, y: dampedRope.position.y };
stepWorld(damped);
const dampedDt = FIXED_DT / SUBSTEPS;
if (Math.abs(dampedCloth.position.x - clothOrigin.x) > 1e-9) {
  throw new Error("cloth damping override did not replace the world damping");
}
const clothExpectedY = clothOrigin.y + damped.settings.gravityY * dampedDt * dampedDt * SUBSTEPS;
if (Math.abs(dampedCloth.position.y - clothExpectedY) > 1e-9) {
  throw new Error("cloth with a damping-only override did not fall under world gravity");
}
const worldDamping = damped.settings.damping;
const ropeExpectedX = ropeOrigin.x + 10 * worldDamping + 10 * worldDamping * worldDamping;
if (Math.abs(dampedRope.position.x - ropeExpectedX) > 1e-9) {
  throw new Error("rope without an override did not apply world damping");
}
if (damped.settings.damping !== 0.99) {
  throw new Error("cloth damping override changed the world damping");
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
for (const kind of ["soft", "rope"]) {
  const pinWorld = createWorld(SEED, 960, 540);
  const target = pinWorld.particles.find((particle) => particle.kind === kind && !particle.pinned);
  recordEvent(pinWorld, { type: "pin", targetId: target.id });
  if (!target.pinned) throw new Error(`${kind} pin event did not pin its particle`);
  const held = { ...target.position };
  stepWorld(pinWorld);
  if (target.position.x !== held.x || target.position.y !== held.y) {
    throw new Error(`pinned ${kind} particle moved during a step`);
  }
  const unpinned = recordEvent(pinWorld, { type: "unpin", targetId: target.id });
  if (target.pinned) throw new Error(`${kind} unpin event did not unpin its particle`);
  if (pinWorld.recordedEvents.length !== 2) {
    throw new Error(`${kind} unpin event was not recorded on the event list`);
  }
  if (pinWorld.recordedEvents[1] !== unpinned) {
    throw new Error(`${kind} unpin event is not the second recorded event`);
  }
  if (unpinned.type !== "unpin" || unpinned.tick !== pinWorld.tick || unpinned.tick !== 1) {
    throw new Error(`${kind} unpin event has the wrong type or tick`);
  }
}
let unknownThrew = false;
try {
  applyEvent(pinned, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");
console.log("ok");
