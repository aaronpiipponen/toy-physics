// Headless deterministic check for the opening world, ids, outlines, the grab pull, recorded events,
// pinned particles, constraint settle, kind overrides, seeded placement, braced soft-body loops,
// ropes, wind, tearing, pin and unpin of every particle kind, release from rest on unpin, a
// responsive opening layout at phone and desktop sizes, sustained sway under the default damping,
// and a draped cloth settle.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { makeClothPatch, makeRope, makeSoftBody } from "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { distance } from "./js/vec2.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const joined = (constraint, left, right) =>
  (constraint.a === left && constraint.b === right) || (constraint.a === right && constraint.b === left);

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const seededPlacement = (world) =>
  JSON.stringify(
    world.particles
      .filter((particle) => particle.kind === "soft" || particle.kind === "rope")
      .map((particle) => [particle.kind, particle.position.x, particle.position.y]),
  );
const placement = seededPlacement(first);
if (
  !first.particles.some((particle) => particle.kind === "soft") ||
  !first.particles.some((particle) => particle.kind === "rope")
) {
  throw new Error("opening world lacks a soft body or a rope");
}
if (placement !== seededPlacement(second)) throw new Error("seeded placement differs between two builds");
if (placement === seededPlacement(createWorld(SEED + 1, 960, 540))) {
  throw new Error("seeded placement did not change with the seed");
}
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
if (first.constraints.length !== 227) {
  throw new Error(`the opening world has ${first.constraints.length} constraints at tick ${first.tick}, not 227`);
}
for (const constraint of first.constraints) {
  const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
  if (stretch > 2) throw new Error(`constraint stretched ${stretch} pixels from its rest length at tick ${first.tick}`);
}
const layoutWorlds = [createWorld(SEED, 360, 640), createWorld(SEED, 390, 750), createWorld(SEED, 960, 540)];
for (const world of layoutWorlds) {
  const cloth = world.particles.filter((particle) => particle.kind === "cloth");
  if (cloth.length !== 120) throw new Error(`a ${world.width}x${world.height} opening world has ${cloth.length} cloth particles`);
  if (!(cloth[60].position.x > cloth[9].position.x)) {
    throw new Error(`the ${world.width}x${world.height} opening cloth patches are not side by side`);
  }
  if (!(cloth[60].position.y > cloth[0].position.y)) {
    throw new Error(`the ${world.width}x${world.height} right cloth patch is not lower than the left patch`);
  }
  for (const particle of world.particles) {
    if (
      !(
        particle.position.x >= 0 &&
        particle.position.x <= world.width &&
        particle.position.y >= 0 &&
        particle.position.y <= world.height
      )
    ) {
      throw new Error(`opening particle ${particle.id} starts outside the ${world.width}x${world.height} canvas`);
    }
  }
  for (const body of world.bodies) {
    if (
      !(
        body.position.x - body.radius >= 0 &&
        body.position.x + body.radius <= world.width &&
        body.position.y - body.radius >= 0 &&
        body.position.y + body.radius <= world.height
      )
    ) {
      throw new Error(`opening body ${body.id} starts outside the ${world.width}x${world.height} canvas`);
    }
  }
  for (let tick = 0; tick < 600; tick += 1) stepWorld(world);
  if (world.constraints.length !== 227) {
    throw new Error(`the ${world.width}x${world.height} opening world holds ${world.constraints.length} constraints at tick 600`);
  }
  for (const constraint of world.constraints) {
    const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
    if (stretch > 2) {
      throw new Error(`a ${world.width}x${world.height} constraint stretched ${stretch} pixels at tick 600`);
    }
  }
  for (const particle of world.particles) {
    if (
      !(
        particle.position.x > 0 &&
        particle.position.x < world.width &&
        particle.position.y > 0 &&
        particle.position.y < world.height
      )
    ) {
      throw new Error(`particle ${particle.id} was clamped against a wall in the ${world.width}x${world.height} world`);
    }
  }
  const rightmostCloth = Math.max(...cloth.map((particle) => particle.position.x));
  if (!(rightmostCloth < world.width)) {
    throw new Error(`wind-blown cloth clamped flat on the right wall of the ${world.width}x${world.height} world`);
  }
  for (const body of world.bodies) {
    if (
      !(
        body.position.x - body.radius >= 0 &&
        body.position.x + body.radius <= world.width &&
        body.position.y - body.radius >= 0 &&
        body.position.y + body.radius <= world.height
      )
    ) {
      throw new Error(`body ${body.id} left the ${world.width}x${world.height} canvas by tick 600`);
    }
  }
}
const swayWorld = layoutWorlds[2];
for (let tick = 0; tick < 1800; tick += 1) stepWorld(swayWorld);
const swayStart = swayWorld.particles.map((particle) => ({
  kind: particle.kind,
  position: { ...particle.position },
}));
for (let tick = 0; tick < 60; tick += 1) stepWorld(swayWorld);
for (const kind of ["cloth", "soft", "rope"]) {
  let maxDisplacement = 0;
  for (let index = 0; index < swayStart.length; index += 1) {
    if (swayStart[index].kind !== kind) continue;
    const displacement = distance(swayStart[index].position, swayWorld.particles[index].position);
    if (displacement > maxDisplacement) maxDisplacement = displacement;
  }
  if (!(maxDisplacement > 0.5)) {
    throw new Error(`the ${kind} particles did not sway between ticks 2400 and 2460`);
  }
}
if (swayWorld.constraints.length !== 227) {
  throw new Error(`the 960x540 opening world holds ${swayWorld.constraints.length} constraints at tick 2460`);
}
for (const particle of swayWorld.particles) {
  if (
    !(
      particle.position.x > 0 &&
      particle.position.x < swayWorld.width &&
      particle.position.y > 0 &&
      particle.position.y < swayWorld.height
    )
  ) {
    throw new Error(`particle ${particle.id} was clamped against a wall in the 960x540 world at tick 2460`);
  }
}
const overridden = createWorld(SEED, 960, 540);
const openingKinds = new Set(overridden.particles.map((particle) => particle.kind));
if (!["cloth", "soft", "rope"].every((kind) => openingKinds.has(kind))) {
  throw new Error("opening world does not carry cloth, soft and rope particles");
}
const clothParticles = overridden.particles.filter((particle) => particle.kind === "cloth");
const clothAtStart = clothParticles.map((particle) => ({ id: particle.id, position: { ...particle.position } }));
const worldGravity = overridden.settings.gravityY;
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.wind = { x: 0, y: 0 };
stepWorld(overridden);
if (overridden.settings.gravityY !== worldGravity) throw new Error("kind override changed the world gravity");
for (const start of clothAtStart) {
  const particle = overridden.particles.find((candidate) => candidate.id === start.id);
  if (particle.position.x !== start.position.x || particle.position.y !== start.position.y) {
    throw new Error(`cloth particle ${start.id} moved under a zero gravity override`);
  }
}
const damped = createWorld(SEED, 960, 540);
const worldDamping = damped.settings.damping;
damped.settings.gravityY = 0;
damped.settings.wind = { x: 0, y: 0 };
damped.settings.kinds = { rope: { damping: 0 } };
const dampedRope = makeRope(damped, { x: 700, y: 200 }, 2, 10);
for (const particle of dampedRope) particle.position.x += 10;
const dampedStart = dampedRope.map((particle) => ({ ...particle.position }));
stepWorld(damped);
if (damped.settings.damping !== worldDamping) throw new Error("kind damping override changed the world damping");
for (let index = 0; index < dampedRope.length; index += 1) {
  const particle = dampedRope[index];
  if (particle.position.x !== dampedStart[index].x || particle.position.y !== dampedStart[index].y) {
    throw new Error(`rope particle ${particle.id} moved under a zero damping override`);
  }
}

const iterated = createWorld(SEED, 960, 540);
iterated.settings.gravityY = 0;
iterated.settings.wind = { x: 0, y: 0 };
iterated.settings.constraintIterations = 0;
const iteratedRope = makeRope(iterated, { x: 200, y: 200 }, 2, 10, true, false);
iteratedRope[1].position.y += 20;
iteratedRope[1].previous = { ...iteratedRope[1].position };
stepWorld(iterated);
if (distance(iteratedRope[0].position, iteratedRope[1].position) !== 30) {
  throw new Error("a constraint pass solved constraints with zero constraint iterations");
}
iterated.settings.constraintIterations = 1;
stepWorld(iterated);
if (Math.abs(distance(iteratedRope[0].position, iteratedRope[1].position) - 10) > 1e-6) {
  throw new Error("one constraint iteration did not restore the stretched pair to its rest length");
}

const softParticles = first.particles.filter((particle) => particle.kind === "soft");
const softSet = new Set(softParticles);
const softConstraints = first.constraints.filter(
  (constraint) => softSet.has(constraint.a) && softSet.has(constraint.b),
);
if (softParticles.length < 4 || softConstraints.length !== softParticles.length * 2 - 2) {
  throw new Error("soft body is not a closed braced ring of internal constraints");
}
for (let index = 0; index < softParticles.length; index += 1) {
  const next = softParticles[(index + 1) % softParticles.length];
  if (!softConstraints.some((constraint) => joined(constraint, softParticles[index], next))) {
    throw new Error(`soft-body particles ${index} and ${(index + 1) % softParticles.length} are not joined`);
  }
  if (
    index + 2 < softParticles.length &&
    !softConstraints.some((constraint) => joined(constraint, softParticles[index], softParticles[index + 2]))
  ) {
    throw new Error(`soft-body particles ${index} and ${index + 2} are not joined by a chord`);
  }
}

const ropeParticles = first.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length < 2) throw new Error("opening rope has fewer than two particles");
if (!ropeParticles[0].pinned) throw new Error("opening rope start is not pinned");
if (ropeParticles[ropeParticles.length - 1].pinned) throw new Error("opening rope end is pinned");
const ropeSet = new Set(ropeParticles);
const ropeConstraints = first.constraints.filter(
  (constraint) => ropeSet.has(constraint.a) && ropeSet.has(constraint.b),
);
if (ropeConstraints.length !== ropeParticles.length - 1) {
  throw new Error("rope chain does not have one constraint between each adjacent pair");
}
for (let index = 0; index + 1 < ropeParticles.length; index += 1) {
  const next = ropeParticles[index + 1];
  const linked = ropeConstraints.some(
    (constraint) =>
      (constraint.a === ropeParticles[index] && constraint.b === next) ||
      (constraint.a === next && constraint.b === ropeParticles[index]),
  );
  if (!linked) throw new Error(`rope particles ${index} and ${index + 1} are not constrained together`);
}

const ropeWorld = createWorld(SEED, 960, 540);
const freeRope = makeRope(ropeWorld, { x: 700, y: 100 }, 4, 12);
if (freeRope.length !== 4 || freeRope.some((particle) => particle.kind !== "rope" || particle.pinned)) {
  throw new Error("a free rope particle is not an unpinned rope particle");
}
const freeSet = new Set(freeRope);
const freeConstraints = ropeWorld.constraints.filter(
  (constraint) => freeSet.has(constraint.a) && freeSet.has(constraint.b),
);
if (freeConstraints.length !== 3) throw new Error("a free rope of four particles has no three chain constraints");
for (let index = 0; index + 1 < freeRope.length; index += 1) {
  const next = freeRope[index + 1];
  const linked = freeConstraints.some(
    (constraint) =>
      (constraint.a === freeRope[index] && constraint.b === next) ||
      (constraint.a === next && constraint.b === freeRope[index]),
  );
  if (!linked) throw new Error(`free rope particles ${index} and ${index + 1} are not chained`);
}
const endPinnedRope = makeRope(ropeWorld, { x: 800, y: 100 }, 3, 12, false, true);
if (endPinnedRope[0].pinned || !endPinnedRope[2].pinned) {
  throw new Error("a rope pinned only at its end has the wrong pins");
}

const windy = createWorld(SEED, 960, 540);
windy.settings.kinds = { rope: { gravityY: 0 } };
windy.settings.wind = { x: 0, y: 0 };
const drifting = makeRope(windy, { x: 700, y: 200 }, 3, 10);
const driftStart = drifting.map((particle) => ({ ...particle.position }));
stepWorld(windy);
for (let index = 0; index < drifting.length; index += 1) {
  if (drifting[index].position.x !== driftStart[index].x || drifting[index].position.y !== driftStart[index].y) {
    throw new Error(`rope particle ${index} moved under zero wind and zero gravity`);
  }
}
windy.settings.wind = { x: 300, y: 150 };
const pinnedRope = makeRope(windy, { x: 600, y: 300 }, 2, 10, true, false);
const pinnedStart = { ...pinnedRope[0].position };
stepWorld(windy);
if (pinnedRope[0].position.x !== pinnedStart.x || pinnedRope[0].position.y !== pinnedStart.y) {
  throw new Error("a pinned particle moved under wind");
}
for (let index = 0; index < drifting.length; index += 1) {
  if (!(drifting[index].position.x > driftStart[index].x && drifting[index].position.y > driftStart[index].y)) {
    throw new Error(`rope particle ${index} did not move along the wind`);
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
} catch {
  unknownThrew = true;
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");

const tearWorld = createWorld(SEED, 960, 540);
tearWorld.settings.wind = { x: 0, y: 0 };
tearWorld.settings.stretchLimit = 5;
tearWorld.settings.kinds = { cloth: { gravityY: 0 }, soft: { gravityY: 0 }, rope: { gravityY: 0 } };
const stretchLoop = makeSoftBody(tearWorld, { x: 300, y: 320 }, 16, 4);
const intactRope = makeRope(tearWorld, { x: 800, y: 100 }, 2, 10);
stretchLoop[0].position.y -= 40;
stretchLoop[0].previous = { ...stretchLoop[0].position };
const tearCount = tearWorld.constraints.length;
stepWorld(tearWorld);
if (tearWorld.constraints.length !== tearCount - 3) {
  throw new Error("tearing did not remove exactly three constraints past the stretch limit");
}
const loopSet = new Set(stretchLoop);
const loopConstraints = tearWorld.constraints.filter(
  (constraint) => loopSet.has(constraint.a) && loopSet.has(constraint.b),
);
if (loopConstraints.length !== 3) throw new Error("tearing did not leave three soft-loop constraints");
if (loopConstraints.some((constraint) => constraint.a === stretchLoop[0] || constraint.b === stretchLoop[0])) {
  throw new Error("a torn soft-loop constraint touching the stretched particle remains");
}
if (
  !loopConstraints.some((constraint) => joined(constraint, stretchLoop[1], stretchLoop[2])) ||
  !loopConstraints.some((constraint) => joined(constraint, stretchLoop[2], stretchLoop[3])) ||
  !loopConstraints.some((constraint) => joined(constraint, stretchLoop[1], stretchLoop[3]))
) {
  throw new Error("the remaining soft-loop constraints do not link particles 1 to 2, 2 to 3 and 1 to 3");
}
const intactSet = new Set(intactRope);
if (
  tearWorld.constraints.filter(
    (constraint) => intactSet.has(constraint.a) && intactSet.has(constraint.b),
  ).length !== 1
) {
  throw new Error("the intact rope constraint did not survive tearing");
}

const boundaryWorld = createWorld(SEED, 960, 540);
boundaryWorld.settings.wind = { x: 0, y: 0 };
boundaryWorld.settings.stretchLimit = 5;
boundaryWorld.settings.kinds = {
  cloth: { gravityY: 0 },
  soft: { gravityY: 0 },
  rope: { gravityY: 0 },
};
const compressedPair = makeRope(boundaryWorld, { x: 200, y: 200 }, 2, 10, true, true);
const stretchedPair = makeRope(boundaryWorld, { x: 400, y: 200 }, 2, 10, true, true);
compressedPair[1].position.y -= 8;
compressedPair[1].previous = { ...compressedPair[1].position };
stretchedPair[1].position.y += 20;
stretchedPair[1].previous = { ...stretchedPair[1].position };
const compressedConstraint = boundaryWorld.constraints.find((constraint) =>
  joined(constraint, compressedPair[0], compressedPair[1]),
);
const stretchedConstraint = boundaryWorld.constraints.find((constraint) =>
  joined(constraint, stretchedPair[0], stretchedPair[1]),
);
stepWorld(boundaryWorld);
if (!boundaryWorld.constraints.includes(compressedConstraint)) {
  throw new Error("a compressed pair past its rest length tore");
}
if (boundaryWorld.constraints.includes(stretchedConstraint)) {
  throw new Error("a stretched pair with both endpoints pinned did not tear");
}

const pinWorld = createWorld(SEED, 960, 540);
for (let tick = 0; tick < 10; tick += 1) stepWorld(pinWorld);
for (const kind of ["cloth", "soft", "rope"]) {
  const target = pinWorld.particles.find((particle) => particle.kind === kind && !particle.pinned);
  if (target === undefined) throw new Error(`the opening world has no unpinned ${kind} particle`);
  recordEvent(pinWorld, { type: "pin", targetId: target.id });
  if (!target.pinned) throw new Error(`the pin event did not pin a ${kind} particle`);
  const held = { ...target.position };
  for (let tick = 0; tick < 10; tick += 1) stepWorld(pinWorld);
  if (!target.pinned || target.position.x !== held.x || target.position.y !== held.y) {
    throw new Error(`pinned ${kind} particle ${target.id} did not hold its position`);
  }
  applyEvent(pinWorld, { tick: pinWorld.tick, type: "unpin", targetId: target.id });
  if (target.pinned) throw new Error(`the unpin event did not unpin a ${kind} particle`);
  for (let tick = 0; tick < 10; tick += 1) stepWorld(pinWorld);
  if (target.position.x === held.x && target.position.y === held.y) {
    throw new Error(`unpinned ${kind} particle ${target.id} did not move`);
  }
}

const releaseWorld = createWorld(SEED, 960, 540);
releaseWorld.settings.gravityY = 0;
releaseWorld.settings.wind = { x: 0, y: 0 };
const released = makeRope(releaseWorld, { x: 500, y: 200 }, 1, 10)[0];
released.previous = { x: released.position.x - 10, y: released.position.y };
const beforeMove = { ...released.position };
stepWorld(releaseWorld);
if (released.position.x === beforeMove.x) throw new Error("the rope particle did not move before pinning");
recordEvent(releaseWorld, { type: "pin", targetId: released.id });
if (!released.pinned) throw new Error("the pin event did not pin the moving rope particle");
const pinHold = { ...released.position };
for (let tick = 0; tick < 5; tick += 1) stepWorld(releaseWorld);
if (released.position.x !== pinHold.x || released.position.y !== pinHold.y) {
  throw new Error("the pinned moving rope particle did not hold its position");
}
if (released.previous.x === released.position.x && released.previous.y === released.position.y) {
  throw new Error("the pinned rope particle does not retain its pre-pin previous position");
}
applyEvent(releaseWorld, { tick: releaseWorld.tick, type: "unpin", targetId: released.id });
if (released.pinned) throw new Error("the unpin event did not unpin the rope particle");
if (
  released.previous === released.position ||
  released.previous.x !== released.position.x ||
  released.previous.y !== released.position.y
) {
  throw new Error("unpin did not copy the current position into previous");
}
stepWorld(releaseWorld);
if (released.position.x !== pinHold.x || released.position.y !== pinHold.y) {
  throw new Error("the unpinned rope particle did not start from rest");
}

const drape = createWorld(SEED, 960, 540);
drape.settings.wind = { x: 0, y: 0 };
const drapePatch = makeClothPatch(drape, { x: 600, y: 40 }, 8, 6, 20);
for (let tick = 0; tick < 600; tick += 1) stepWorld(drape);
const drapeSet = new Set(drapePatch);
const drapeConstraints = drape.constraints.filter(
  (constraint) => drapeSet.has(constraint.a) && drapeSet.has(constraint.b),
);
for (const constraint of drapeConstraints) {
  const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
  if (stretch > 2) {
    throw new Error(`draped cloth constraint stretched ${stretch} pixels from its rest length`);
  }
}
for (let row = 0; row < 6; row += 1) {
  for (let column = 0; column < 8; column += 1) {
    const particle = drapePatch[row * 8 + column];
    if (
      column + 1 < 8 &&
      !drapeConstraints.some((constraint) => joined(constraint, particle, drapePatch[row * 8 + column + 1]))
    ) {
      throw new Error(`draped cloth is missing the horizontal constraint at row ${row} column ${column}`);
    }
    if (
      row + 1 < 6 &&
      !drapeConstraints.some((constraint) => joined(constraint, particle, drapePatch[(row + 1) * 8 + column]))
    ) {
      throw new Error(`draped cloth is missing the vertical constraint at row ${row} column ${column}`);
    }
  }
}
console.log("ok");
