// Headless deterministic check for the opening world state, ids, cloth drape and settle, per-kind overrides, the soft-body loop, the rope, wind, outlines, the grab pull, recorded events, tearing and pinning.
import { createWorld, stepWorld, SEED, FIXED_DT, SUBSTEPS } from "./js/world.js";
import { makeRope } from "./js/cloth.js";
import { distance } from "./js/vec2.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";

const settleTolerance = 2;
const settleMotionTolerance = 0.05;
const dt = FIXED_DT / SUBSTEPS;

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
if (FIXED_DT !== 1 / 120) throw new Error("fixed tick duration is not 1/120 second");
if (SUBSTEPS !== 2) throw new Error("step does not run two substeps");
if (first.tick !== 0) throw new Error("new world tick is not zero");
if (first.settings.constraintIterations !== 3) throw new Error("default constraint iterations is not three");
if (first.settings.stretchLimit !== 2) throw new Error("default stretch limit is not two");
if (first.settings.gravityY !== 900) throw new Error("default gravity is not 900");
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
const pinnedAtZero = first.particles.filter((particle) => particle.pinned).map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
if (pinnedAtZero.length === 0) throw new Error("opening state has no pinned particles");
const openingConstraintCount = first.constraints.length;
const freeClothAtZero = first.particles
  .filter((particle) => particle.kind === "cloth" && !particle.pinned)
  .map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));

const otherSeed = createWorld(SEED + 1, 960, 540);
const firstSoftField = first.particles.filter((particle) => particle.kind === "soft");
const otherSoftField = otherSeed.particles.filter((particle) => particle.kind === "soft");
const firstSoftCenter = firstSoftField.reduce(
  (sum, particle) => ({ x: sum.x + particle.position.x / firstSoftField.length, y: sum.y + particle.position.y / firstSoftField.length }),
  { x: 0, y: 0 },
);
const otherSoftCenter = otherSoftField.reduce(
  (sum, particle) => ({ x: sum.x + particle.position.x / otherSoftField.length, y: sum.y + particle.position.y / otherSoftField.length }),
  { x: 0, y: 0 },
);
const firstRopeField = first.particles.filter((particle) => particle.kind === "rope");
const otherRopeField = otherSeed.particles.filter((particle) => particle.kind === "rope");
const firstRopeStart = firstRopeField[0].position;
const otherRopeStart = otherRopeField[0].position;
const firstRopeEnd = firstRopeField[firstRopeField.length - 1].position;
const otherRopeEnd = otherRopeField[otherRopeField.length - 1].position;
if (firstSoftCenter.x === otherSoftCenter.x && firstSoftCenter.y === otherSoftCenter.y) {
  throw new Error("soft-body loop center does not depend on the world seed");
}
if (firstRopeStart.x === otherRopeStart.x && firstRopeStart.y === otherRopeStart.y) {
  throw new Error("rope start does not depend on the world seed");
}
if (firstRopeEnd.x === otherRopeEnd.x && firstRopeEnd.y === otherRopeEnd.y) {
  throw new Error("rope end does not depend on the world seed");
}

const openingCloth = first.particles.filter((particle) => particle.kind === "cloth");
if (openingCloth.length !== 100) throw new Error(`opening state holds ${openingCloth.length} cloth particles`);
if (openingCloth.filter((particle) => particle.pinned).length !== 18) {
  throw new Error("opening cloth patches do not pin 18 particles");
}
for (let row = 0; row < 6; row += 1) {
  for (let column = 0; column < 10; column += 1) {
    const particle = openingCloth.find(
      (candidate) => candidate.position.x === 120 + column * 28 && candidate.position.y === 60 + row * 28,
    );
    if (particle === undefined) throw new Error(`first cloth patch has no particle at row ${row} column ${column}`);
    if (particle.pinned !== (row === 0)) {
      throw new Error(`first cloth patch particle at row ${row} column ${column} has wrong pin state`);
    }
  }
}
for (let row = 0; row < 5; row += 1) {
  for (let column = 0; column < 8; column += 1) {
    const particle = openingCloth.find(
      (candidate) => candidate.position.x === 120 + column * 20 && candidate.position.y === 240 + row * 20,
    );
    if (particle === undefined) throw new Error(`second cloth patch has no particle at row ${row} column ${column}`);
    if (particle.pinned !== (row === 0)) {
      throw new Error(`second cloth patch particle at row ${row} column ${column} has wrong pin state`);
    }
  }
}
const openingClothConstraints = first.constraints.filter(
  (constraint) => constraint.a.kind === "cloth" && constraint.b.kind === "cloth",
);
if (openingClothConstraints.length !== 171) {
  throw new Error(`opening cloth patches hold ${openingClothConstraints.length} cloth constraints`);
}
for (const constraint of openingClothConstraints) {
  const { a, b, rest } = constraint;
  const firstPatch = a.position.y < 220 && b.position.y < 220;
  const secondPatch = a.position.y >= 220 && b.position.y >= 220;
  if (!firstPatch && !secondPatch) throw new Error("cloth constraint connects particles from different patches");
  const spacing = firstPatch ? 28 : 20;
  const dx = Math.abs(b.position.x - a.position.x);
  const dy = Math.abs(b.position.y - a.position.y);
  if (rest !== spacing) throw new Error(`cloth constraint rest ${rest} is not the patch spacing ${spacing}`);
  if (!((dx === spacing && dy === 0) || (dx === 0 && dy === spacing))) {
    throw new Error("cloth constraint does not connect particles one patch spacing apart");
  }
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
const reachedSoft = new Set();
const softStack = [softParticles[0]];
while (softStack.length > 0) {
  const particle = softStack.pop();
  if (reachedSoft.has(particle)) continue;
  reachedSoft.add(particle);
  for (const constraint of softConstraints) {
    if (constraint.a === particle && !reachedSoft.has(constraint.b)) {
      softStack.push(constraint.b);
    } else if (constraint.b === particle && !reachedSoft.has(constraint.a)) {
      softStack.push(constraint.a);
    }
  }
}
if (reachedSoft.size !== softParticles.length) {
  throw new Error("soft-body loop constraints do not connect all its particles");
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
for (let index = 0; index < ropeParticles.length - 1; index += 1) {
  const a = ropeParticles[index];
  const b = ropeParticles[index + 1];
  const linked = ropeConstraints.some(
    (constraint) => (constraint.a === a && constraint.b === b) || (constraint.a === b && constraint.b === a),
  );
  if (!linked) throw new Error(`rope particles ${a.id} and ${b.id} have no chain constraint`);
}

for (const [pinStart, pinEnd] of [[true, false], [false, true], [true, true], [false, false]]) {
  const scratch = { nextId: 0, particles: [], constraints: [] };
  const madeRope = makeRope(scratch, { x: 0, y: 0 }, { x: 120, y: 0 }, 4, pinStart, pinEnd);
  if (madeRope.length !== 5 || scratch.particles.length !== 5) {
    throw new Error(`makeRope with pinStart ${pinStart} and pinEnd ${pinEnd} did not make 5 particles`);
  }
  for (let index = 0; index < madeRope.length; index += 1) {
    const particle = madeRope[index];
    if (particle !== scratch.particles[index]) {
      throw new Error("makeRope return does not match scratch particles");
    }
    if (particle.id !== index || particle.kind !== "rope") {
      throw new Error(`rope particle ${index} has wrong id or kind`);
    }
    if (particle.position.x !== index * 30 || particle.position.y !== 0) {
      throw new Error(`rope particle ${index} sits at ${particle.position.x},${particle.position.y}`);
    }
    const expectedPinned = (index === 0 && pinStart === true) || (index === 4 && pinEnd === true);
    if (particle.pinned !== expectedPinned) {
      throw new Error(`rope particle ${index} has wrong pin state for ${pinStart}/${pinEnd}`);
    }
  }
  if (scratch.constraints.length !== 4) throw new Error("makeRope did not make 4 constraints");
  for (let index = 0; index < scratch.constraints.length; index += 1) {
    const constraint = scratch.constraints[index];
    if (constraint.a !== madeRope[index] || constraint.b !== madeRope[index + 1]) {
      throw new Error(`rope constraint ${index} links the wrong particles`);
    }
    if (constraint.rest !== 30) throw new Error(`rope constraint ${index} rests at ${constraint.rest}`);
  }
  if (scratch.nextId !== 5) throw new Error("makeRope did not advance nextId by five");
}

for (let tick = 0; tick < 599; tick += 1) {
  stepWorld(first);
  stepWorld(second);
}
const clothAt599 = first.particles
  .filter((particle) => particle.kind === "cloth")
  .map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
stepWorld(first);
stepWorld(second);
if (first.tick !== 600 || second.tick !== 600) throw new Error("tick did not advance by one per step");
const a = snapshot(first);
const b = snapshot(second);
if (
  a.particles.length === 0 ||
  b.particles.length === 0 ||
  a.bodies.length === 0 ||
  b.bodies.length === 0 ||
  a.particles.length !== b.particles.length ||
  a.bodies.length !== b.bodies.length
) {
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
if (tearing.settings.stretchLimit !== 2) throw new Error("default stretch limit is not two");
tearing.settings.wind = { x: 0, y: 0 };
tearing.settings.gravityY = 0;
const tearingRope = tearing.particles.filter((particle) => particle.kind === "rope");
const prior = tearingRope[tearingRope.length - 2];
const last = tearingRope[tearingRope.length - 1];
const tornConstraint = tearing.constraints.find((constraint) => constraint.a === prior && constraint.b === last);
if (tornConstraint === undefined) throw new Error("rope does not hold its last chain constraint");
const tearingBefore = tearing.constraints.length;
last.position.x = prior.position.x + tornConstraint.rest * tearing.settings.stretchLimit + 1;
last.previous.x = last.position.x;
last.previous.y = last.position.y;
stepWorld(tearing);
if (tearing.constraints.length !== tearingBefore - 1 || tearing.constraints.includes(tornConstraint)) {
  throw new Error("step did not tear exactly the overstretched rope constraint");
}

const limitWorld = createWorld(SEED, 960, 540);
limitWorld.settings.gravityY = 0;
limitWorld.settings.wind = { x: 0, y: 0 };
limitWorld.constraints = [];
const limitTargets = limitWorld.particles.filter((particle) => !particle.pinned);
const limitA = limitTargets[0];
const limitB = limitTargets[1];
limitA.position.x = 100;
limitA.position.y = 100;
limitA.previous.x = 100;
limitA.previous.y = 100;
limitB.position.x = 120;
limitB.position.y = 100;
limitB.previous.x = 120;
limitB.previous.y = 100;
const limitConstraint = { a: limitA, b: limitB, rest: 10 };
limitWorld.constraints.push(limitConstraint);
stepWorld(limitWorld);
if (limitWorld.constraints.length !== 1 || !limitWorld.constraints.includes(limitConstraint)) {
  throw new Error("a constraint at exactly the stretch limit was torn");
}

const fragile = createWorld(SEED, 960, 540);
fragile.settings.stretchLimit = 0.5;
stepWorld(fragile);
if (fragile.constraints.length !== 0) {
  throw new Error("a 0.5 stretch limit did not tear every opening constraint");
}

const iterationRuns = [];
for (const count of [0, 1, 3]) {
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.wind = { x: 0, y: 0 };
  world.settings.constraintIterations = count;
  const rope = world.particles.filter((particle) => particle.kind === "rope");
  const secondLast = rope[rope.length - 2];
  const ropeLast = rope[rope.length - 1];
  const chainConstraint = world.constraints.find(
    (constraint) => constraint.a === secondLast && constraint.b === ropeLast,
  );
  if (chainConstraint === undefined) throw new Error("opening rope does not hold its last constraint");
  ropeLast.position.x = secondLast.position.x + chainConstraint.rest * 1.5;
  ropeLast.position.y = secondLast.position.y;
  ropeLast.previous.x = ropeLast.position.x;
  ropeLast.previous.y = ropeLast.position.y;
  const perturbed = { x: ropeLast.position.x, y: ropeLast.position.y };
  stepWorld(world);
  iterationRuns.push({ world, ropeLast, secondLast, constraint: chainConstraint, perturbed });
}
const zeroIterations = iterationRuns[0];
if (
  zeroIterations.ropeLast.position.x !== zeroIterations.perturbed.x ||
  zeroIterations.ropeLast.position.y !== zeroIterations.perturbed.y
) {
  throw new Error("zero constraint iterations moved the perturbed rope particle");
}
for (const run of [iterationRuns[1], iterationRuns[2]]) {
  const current = distance(run.ropeLast.position, run.secondLast.position);
  if (!(current < run.constraint.rest * 1.5)) {
    throw new Error(`constraint solve with ${run.world.settings.constraintIterations} iterations did not move the last particle toward rest`);
  }
}
const oneIteration = iterationRuns[1];
const threeIterations = iterationRuns[2];
if (
  oneIteration.ropeLast.position.x === threeIterations.ropeLast.position.x &&
  oneIteration.ropeLast.position.y === threeIterations.ropeLast.position.y
) {
  throw new Error("one and three constraint iterations moved the last rope particle to the same position");
}

const clampWorld = createWorld(SEED, 960, 540);
clampWorld.constraints = [];
clampWorld.settings.gravityY = 0;
clampWorld.settings.wind = { x: 0, y: 0 };
const clampTargets = clampWorld.particles.filter((particle) => !particle.pinned);
const leftParticle = clampTargets[0];
const rightParticle = clampTargets[1];
const floorParticle = clampTargets[2];
leftParticle.position.x = -50;
leftParticle.position.y = 100;
leftParticle.previous.x = -50;
leftParticle.previous.y = 100;
rightParticle.position.x = clampWorld.width + 50;
rightParticle.position.y = 100;
rightParticle.previous.x = clampWorld.width + 50;
rightParticle.previous.y = 100;
floorParticle.position.x = 100;
floorParticle.position.y = clampWorld.height + 50;
floorParticle.previous.x = 100;
floorParticle.previous.y = clampWorld.height + 50;
stepWorld(clampWorld);
if (leftParticle.position.x !== 0 || leftParticle.position.y !== 100) {
  throw new Error("a particle left of the wall was not clamped to x zero");
}
if (rightParticle.position.x !== clampWorld.width || rightParticle.position.y !== 100) {
  throw new Error("a particle right of the wall was not clamped to the world width");
}
if (floorParticle.position.x !== 100 || floorParticle.position.y !== clampWorld.height) {
  throw new Error("a particle below the floor was not clamped to the world height");
}

const windWorld = createWorld(SEED, 960, 540);
windWorld.settings.gravityY = 0;
windWorld.settings.wind = { x: 200, y: 0 };
const soft = windWorld.particles.find((particle) => particle.kind === "soft");
const zero = { x: soft.position.x, y: soft.position.y };
stepWorld(windWorld);
if (!(soft.position.x > zero.x)) throw new Error("wind did not move a free soft-body particle along its direction");
const expectedWindX = 200 * dt * dt * (2 + windWorld.settings.damping);
if (Math.abs(soft.position.x - zero.x - expectedWindX) > 1e-6) {
  throw new Error(`x wind moved a free soft-body particle ${(soft.position.x - zero.x).toFixed(6)} instead of ${expectedWindX.toFixed(6)}`);
}
if (Math.abs(soft.position.y - zero.y) > 0.01) {
  throw new Error("wind moved a free soft-body particle across its direction");
}

const windYWorld = createWorld(SEED, 960, 540);
windYWorld.settings.gravityY = 0;
windYWorld.settings.wind = { x: 0, y: 200 };
const softY = windYWorld.particles.find((particle) => particle.kind === "soft");
const zeroY = { x: softY.position.x, y: softY.position.y };
stepWorld(windYWorld);
if (!(softY.position.y > zeroY.y)) throw new Error("y wind did not move a free soft-body particle along positive y");
const expectedWindY = 200 * dt * dt * (2 + windYWorld.settings.damping);
if (Math.abs(softY.position.y - zeroY.y - expectedWindY) > 1e-6) {
  throw new Error(`y wind moved a free soft-body particle ${(softY.position.y - zeroY.y).toFixed(6)} instead of ${expectedWindY.toFixed(6)}`);
}
if (Math.abs(softY.position.x - zeroY.x) > 0.01) {
  throw new Error("y wind moved a free soft-body particle across its direction");
}

const pinnedWindWorld = createWorld(SEED, 960, 540);
pinnedWindWorld.settings.gravityY = 0;
pinnedWindWorld.settings.wind = { x: 200, y: 200 };
const pinnedWindParticle = pinnedWindWorld.particles.find((particle) => particle.pinned);
const pinnedWindStart = { x: pinnedWindParticle.position.x, y: pinnedWindParticle.position.y };
const freeWindParticle = pinnedWindWorld.particles.find((particle) => particle.kind === "soft");
const freeWindStart = { x: freeWindParticle.position.x, y: freeWindParticle.position.y };
stepWorld(pinnedWindWorld);
if (pinnedWindParticle.position.x !== pinnedWindStart.x || pinnedWindParticle.position.y !== pinnedWindStart.y) {
  throw new Error("wind moved a pinned particle");
}
if (!(freeWindParticle.position.x > freeWindStart.x && freeWindParticle.position.y > freeWindStart.y)) {
  throw new Error("wind did not move a free soft-body particle in the same world");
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
if (pinned.tick !== 1) throw new Error(`pinned world tick is ${pinned.tick} after one step`);
for (const target of pinTargets) {
  recordEvent(pinned, { type: "unpin", targetId: target.id });
  if (target.pinned) throw new Error(`unpin event did not unpin ${target.kind} particle ${target.id}`);
}
if (pinned.recordedEvents.length !== pinTargets.length * 2) {
  throw new Error("pin and unpin events were not recorded once per target");
}
for (let index = 0; index < pinTargets.length; index += 1) {
  const pinEvent = pinned.recordedEvents[index];
  if (pinEvent.type !== "pin" || pinEvent.tick !== 0 || pinEvent.targetId !== pinTargets[index].id) {
    throw new Error(`pin event ${index} was not recorded at tick zero for its target`);
  }
  const unpinEvent = pinned.recordedEvents[pinTargets.length + index];
  if (unpinEvent.type !== "unpin" || unpinEvent.tick !== 1 || unpinEvent.targetId !== pinTargets[index].id) {
    throw new Error(`unpin event ${index} was not recorded at tick one for its target`);
  }
}
stepWorld(pinned);
pinTargets.forEach((target, index) => {
  if (target.position.x === held[index].x && target.position.y === held[index].y) {
    throw new Error(`unpinned ${target.kind} particle ${target.id} did not integrate again`);
  }
});
const recordedBeforeUnknown = pinned.recordedEvents.length;
let unknownThrew = false;
try {
  applyEvent(pinned, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = true;
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");
if (pinned.recordedEvents.length !== recordedBeforeUnknown) {
  throw new Error("an unknown event type changed the recorded events");
}

const pinnedGrab = createWorld(SEED, 960, 540);
pinnedGrab.settings.gravityY = 0;
pinnedGrab.settings.wind = { x: 0, y: 0 };
const pinnedGrabTarget = pinnedGrab.particles.find((particle) => particle.pinned);
const pinnedGrabStart = { x: pinnedGrabTarget.position.x, y: pinnedGrabTarget.position.y };
pinnedGrab.grab = {
  target: pinnedGrabTarget,
  point: { x: pinnedGrabStart.x + 100, y: pinnedGrabStart.y },
};
stepWorld(pinnedGrab);
if (!pinnedGrabTarget.pinned) throw new Error("pinned grab target lost its pin");
if (!(pinnedGrabStart.x < pinnedGrabTarget.position.x && pinnedGrabTarget.position.x < pinnedGrabStart.x + 100)) {
  throw new Error("pinned grab target did not move toward the grab point");
}
if (Math.abs(pinnedGrabTarget.position.y - pinnedGrabStart.y) > 1e-9) {
  throw new Error("pinned grab target moved off the grab line");
}
pinnedGrab.grab = null;
const grabbedAt = { x: pinnedGrabTarget.position.x, y: pinnedGrabTarget.position.y };
stepWorld(pinnedGrab);
if (!pinnedGrabTarget.pinned) throw new Error("pinned grab target lost its pin after the grab cleared");
if (pinnedGrabTarget.position.x !== grabbedAt.x || pinnedGrabTarget.position.y !== grabbedAt.y) {
  throw new Error("pinned particle moved after a grab released it");
}

const overridden = createWorld(SEED, 960, 540);
overridden.constraints = [];
overridden.settings.wind = { x: 0, y: 0 };
const overriddenWorldGravity = overridden.settings.gravityY;
overridden.settings.kinds.cloth = { gravityY: 0 };
const overriddenCloth = overridden.particles
  .filter((particle) => particle.kind === "cloth")
  .map((particle) => ({ id: particle.id, x: particle.position.x, y: particle.position.y }));
if (overriddenCloth.length === 0) throw new Error("opening state has no cloth particles");
const overriddenSoft = overridden.particles.find((particle) => particle.kind === "soft");
const overriddenSoftY = overriddenSoft.position.y;
stepWorld(overridden);
if (overridden.settings.gravityY !== overriddenWorldGravity) throw new Error("cloth gravity override rewrote the world gravity");
for (const start of overriddenCloth) {
  const particle = overridden.particles.find((item) => item.id === start.id);
  if (particle.position.x !== start.x || particle.position.y !== start.y) {
    throw new Error(`cloth particle ${start.id} moved under a zero cloth gravity override`);
  }
}
if (!(overriddenSoft.position.y > overriddenSoftY)) {
  throw new Error("a soft-body particle did not fall under the zero cloth gravity override");
}

const positiveOverride = createWorld(SEED, 960, 540);
positiveOverride.constraints = [];
positiveOverride.settings.wind = { x: 0, y: 0 };
positiveOverride.settings.kinds.cloth = { gravityY: 100 };
const positiveWorldGravity = positiveOverride.settings.gravityY;
const positiveCloth = positiveOverride.particles.find(
  (particle) => particle.kind === "cloth" && !particle.pinned,
);
const positiveSoft = positiveOverride.particles.find((particle) => particle.kind === "soft");
const positiveClothStart = { x: positiveCloth.position.x, y: positiveCloth.position.y };
const positiveSoftStart = { x: positiveSoft.position.x, y: positiveSoft.position.y };
stepWorld(positiveOverride);
if (positiveOverride.settings.gravityY !== positiveWorldGravity) {
  throw new Error("cloth gravity override rewrote the world gravity");
}
const positiveClothDy = positiveCloth.position.y - positiveClothStart.y;
const expectedPositiveClothDy = 100 * dt * dt * (2 + positiveOverride.settings.damping);
if (Math.abs(positiveClothDy - expectedPositiveClothDy) > 1e-6) {
  throw new Error(`cloth particle fell ${positiveClothDy.toFixed(6)} instead of ${expectedPositiveClothDy.toFixed(6)}`);
}
if (positiveCloth.position.x !== positiveClothStart.x) throw new Error("cloth gravity override moved a particle sideways");
const positiveSoftDy = positiveSoft.position.y - positiveSoftStart.y;
const expectedPositiveSoftDy = 900 * dt * dt * (2 + positiveOverride.settings.damping);
if (Math.abs(positiveSoftDy - expectedPositiveSoftDy) > 1e-6) {
  throw new Error(`soft particle fell ${positiveSoftDy.toFixed(6)} instead of ${expectedPositiveSoftDy.toFixed(6)}`);
}

const dampingOverride = createWorld(SEED, 960, 540);
dampingOverride.constraints = [];
dampingOverride.settings.wind = { x: 0, y: 0 };
dampingOverride.settings.kinds.cloth = { damping: 0 };
const dampingWorldDamping = dampingOverride.settings.damping;
const dampingCloth = dampingOverride.particles.find(
  (particle) => particle.kind === "cloth" && !particle.pinned,
);
dampingCloth.previous.x = dampingCloth.position.x - 1;
dampingCloth.previous.y = dampingCloth.position.y;
const dampingClothStart = { x: dampingCloth.position.x, y: dampingCloth.position.y };
stepWorld(dampingOverride);
if (dampingOverride.settings.damping !== dampingWorldDamping) {
  throw new Error("cloth damping override rewrote the world damping");
}
if (dampingCloth.position.x !== dampingClothStart.x) {
  throw new Error("zero cloth damping did not kill horizontal velocity");
}
const dampingClothDy = dampingCloth.position.y - dampingClothStart.y;
const expectedDampingClothDy = 900 * dt * dt * (2 + 0);
if (Math.abs(dampingClothDy - expectedDampingClothDy) > 1e-6) {
  throw new Error(`cloth particle fell ${dampingClothDy.toFixed(6)} instead of ${expectedDampingClothDy.toFixed(6)}`);
}
console.log("ok");
