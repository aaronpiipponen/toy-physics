// Headless deterministic check for the opening world, ids, outlines, rigid-body mass, inertia and
// floor rest, materials, impulse contacts, off-center rotation, sleeping, stacks, the spatial hash,
// SAT contacts, the grab pull, recorded events, pointer hit tests, tools, camera math, resize
// bounds, display colors, trails, pinned particles, constraint settle, kind overrides, seeded
// placement, braced soft-body loops, ropes, wind, tearing, pin and unpin of every particle kind,
// release from rest on unpin, a responsive opening layout at phone and desktop sizes, sustained
// sway under the default damping, a draped cloth settle, the seeded presets, the scenario round
// trip, deterministic replay, the fixed-tick clock and the accessible names of page controls.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, resizeWorld, serializeWorld, deserializeWorld } from "./js/world.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";
import {
  PRESETS,
  serializeScenario,
  deserializeScenario,
  listSlotNames,
  saveSlot,
  loadSlot,
  createReplayRecord,
  replayWorld,
} from "./js/scenarios.js";
import { makeClothPatch, makeRope, makeSoftBody } from "./js/cloth.js";
import {
  bodyBounds,
  bodyOutline,
  makeFallingCircle,
  makePolygon,
  materialPair,
  MATERIALS,
} from "./js/bodies.js";
import { findCandidatePairs } from "./js/hash.js";
import { satContact } from "./js/sat.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { outlineContains, nearestGrabbable, nearestErasable } from "./js/interaction.js";
import { PAN_STEP, createCamera, panCamera, zoomCamera, viewCenter } from "./js/camera.js";
import { KIND_COLORS } from "./js/render.js";
import { TRAIL_LENGTH, trailFor } from "./js/trails.js";
import { distance } from "./js/vec2.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

function assertInside(world) {
  for (const particle of world.particles) {
    const { x, y } = particle.position;
    if (x < 0 || x > world.width || y < 0 || y > world.height) {
      throw new Error(`particle ${particle.id} is outside the world`);
    }
  }
  for (const body of world.bodies) {
    const { x, y } = body.position;
    if (
      x - body.radius < 0 ||
      x + body.radius > world.width ||
      y - body.radius < 0 ||
      y + body.radius > world.height
    ) {
      throw new Error(`body ${body.id} is outside the world`);
    }
  }
}

const joined = (constraint, left, right) =>
  (constraint.a === left && constraint.b === right) || (constraint.a === right && constraint.b === left);

function expectThrow(label, run) {
  try {
    run();
  } catch {
    return;
  }
  throw new Error(`${label} did not throw`);
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
assertInside(first);
assertInside(createWorld(SEED, 265, 844));
const resized = createWorld(SEED, 729, 516);
resizeWorld(resized, 265, 820);
assertInside(resized);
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

const clothWorld = createWorld(SEED, 960, 540);
const corner = clothWorld.particles[0];
const freeParticle = clothWorld.particles.find((particle) => particle.kind === "cloth" && !particle.pinned);
if (!corner.pinned || freeParticle === undefined) {
  throw new Error("opening cloth patch has no pinned corner or no free cloth particle");
}
const cornerStart = { x: corner.position.x, y: corner.position.y };
const freeStart = { x: freeParticle.position.x, y: freeParticle.position.y };
for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
if (!(distance(freeStart, freeParticle.position) > 1)) {
  throw new Error("opening cloth patch did not move");
}
if (corner.position.x !== cornerStart.x || corner.position.y !== cornerStart.y) {
  throw new Error("opening cloth corner moved");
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

const squareVertices = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const polygonWorld = createWorld(SEED, 960, 540);
const square = makePolygon(polygonWorld, { x: 100, y: 100 }, squareVertices);
if (Math.abs(square.mass - 400) > 1e-9) {
  throw new Error("polygon mass does not follow density times area");
}
if (Math.abs(square.inertia - (square.mass * 800) / 12) > 1e-9) {
  throw new Error("polygon inertia does not follow the square formula");
}
const polygonOutline = bodyOutline(square);
if (polygonOutline.kind !== "polygon" || polygonOutline.points.length !== 4) {
  throw new Error("polygon outline is wrong");
}
square.angle = Math.PI / 4;
const rotatedBounds = bodyBounds(square);
const halfSpan = 10 * Math.SQRT2;
if (
  Math.abs(rotatedBounds.minX - (100 - halfSpan)) > 1e-9 ||
  Math.abs(rotatedBounds.maxX - (100 + halfSpan)) > 1e-9 ||
  Math.abs(rotatedBounds.minY - (100 - halfSpan)) > 1e-9 ||
  Math.abs(rotatedBounds.maxY - (100 + halfSpan)) > 1e-9
) {
  throw new Error("polygon bounds do not span the rotated square");
}

const contactWorld = createWorld(SEED, 960, 540);
const contactSquare = makePolygon(contactWorld, { x: 100, y: 100 }, squareVertices);
const contactCircle = makeFallingCircle(contactWorld, { x: 115, y: 100 }, 10);
const mixedContact = satContact(contactSquare, contactCircle);
if (
  mixedContact === null ||
  mixedContact.a !== contactSquare ||
  mixedContact.b !== contactCircle ||
  Math.abs(mixedContact.normal.x - 1) > 1e-9 ||
  Math.abs(mixedContact.normal.y) > 1e-9 ||
  Math.abs(mixedContact.penetration - 5) > 1e-9
) {
  throw new Error("circle-polygon contact has the wrong normal or penetration");
}
const squareContactWorld = createWorld(SEED, 960, 540);
const leftSquare = makePolygon(squareContactWorld, { x: 100, y: 100 }, squareVertices);
const rightSquare = makePolygon(squareContactWorld, { x: 110, y: 100 }, squareVertices);
const squareContact = satContact(leftSquare, rightSquare);
if (
  squareContact === null ||
  squareContact.a !== leftSquare ||
  squareContact.b !== rightSquare ||
  Math.abs(squareContact.penetration - 10) > 1e-9 ||
  Math.abs(squareContact.normal.x - 1) > 1e-9 ||
  Math.abs(squareContact.normal.y) > 1e-9 ||
  squareContact.points.length < 1 ||
  squareContact.points.length > 2
) {
  throw new Error("square contact has the wrong normal or penetration");
}
const containedWorld = createWorld(SEED, 960, 540);
const outerVertices = squareVertices.map((vertex) => ({ x: vertex.x * 4, y: vertex.y * 4 }));
const containedOuter = makePolygon(containedWorld, { x: 100, y: 100 }, outerVertices);
const containedInner = makePolygon(containedWorld, { x: 110, y: 100 }, squareVertices);
for (const containedContact of [
  satContact(containedOuter, containedInner),
  satContact(containedInner, containedOuter),
]) {
  if (
    containedContact === null ||
    containedContact.a !== containedOuter ||
    containedContact.b !== containedInner ||
    Math.abs(containedContact.normal.x - 1) > 1e-9 ||
    Math.abs(containedContact.normal.y) > 1e-9 ||
    Math.abs(containedContact.penetration - 40) > 1e-9 ||
    containedContact.points.length < 1 ||
    containedContact.points.length > 2 ||
    containedContact.points.some(
      (point) =>
        Math.abs(point.x - 100) > 1e-9 || Math.abs(point.y - 100) > 10 + 1e-9,
    )
  ) {
    throw new Error("contained square contact has the wrong normal, penetration or points");
  }
}
const separatedWorld = createWorld(SEED, 960, 540);
const farA = makeFallingCircle(separatedWorld, { x: 100, y: 100 }, 10);
const farB = makeFallingCircle(separatedWorld, { x: 200, y: 100 }, 10);
if (satContact(farA, farB) !== null) throw new Error("a separated pair returned a contact");
const circleWorld = createWorld(SEED, 960, 540);
const circleA = makeFallingCircle(circleWorld, { x: 100, y: 100 }, 10);
const circleB = makeFallingCircle(circleWorld, { x: 115, y: 100 }, 10);
const circleContact = satContact(circleA, circleB);
if (
  circleContact === null ||
  circleContact.a !== circleA ||
  circleContact.b !== circleB ||
  Math.abs(circleContact.penetration - 5) > 1e-9 ||
  Math.abs(circleContact.normal.x - 1) > 1e-9 ||
  Math.abs(circleContact.normal.y) > 1e-9
) {
  throw new Error("circle-circle contact has the wrong normal or penetration");
}

const stepContactWorld = createWorld(SEED, 960, 540);
const stepLeft = makePolygon(stepContactWorld, { x: 700, y: 100 }, squareVertices);
const stepRight = makePolygon(stepContactWorld, { x: 710, y: 100 }, squareVertices);
stepWorld(stepContactWorld);
const worldContact = stepContactWorld.contacts.find(
  (contact) => contact.a.id === stepLeft.id && contact.b.id === stepRight.id,
);
if (stepContactWorld.contacts.length !== 1 || worldContact === undefined) {
  throw new Error("stepWorld did not store the overlapping square contact on world.contacts");
}

const hashCounts = [];
for (const count of [25, 100]) {
  const gridWorld = createWorld(SEED, 4000, 4000);
  const gridRng = createRng(SEED);
  const columns = Math.round(Math.sqrt(count));
  for (let index = 0; index < count; index += 1) {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const jitterX = (gridRng.next() - 0.5) * 12;
    const jitterY = (gridRng.next() - 0.5) * 12;
    makeFallingCircle(
      gridWorld,
      { x: 100 + column * 24 + jitterX, y: 400 + row * 24 + jitterY },
      10,
    );
  }
  const pairs = findCandidatePairs(gridWorld.bodies);
  const seen = new Set();
  for (let index = 0; index < pairs.length; index += 1) {
    const pair = pairs[index];
    if (!(pair.a.id < pair.b.id)) throw new Error("candidate pair is not ordered by id");
    const key = `${pair.a.id}:${pair.b.id}`;
    if (seen.has(key)) throw new Error("candidate pair list has a duplicate");
    seen.add(key);
    if (index > 0) {
      const previous = pairs[index - 1];
      if (
        previous.a.id > pair.a.id ||
        (previous.a.id === pair.a.id && previous.b.id >= pair.b.id)
      ) {
        throw new Error("candidate pair list is not ordered by a.id then b.id");
      }
    }
  }
  hashCounts.push(pairs.length);
}
if (
  !(hashCounts[1] > 0) ||
  !(hashCounts[1] <= 8 * hashCounts[0]) ||
  !(hashCounts[1] < (100 * 99) / 4)
) {
  throw new Error("candidate pair counts do not follow the hash scaling bound");
}
const defaultPair = materialPair("default", "default");
if (
  Math.abs(defaultPair.friction - 0.4) > 1e-9 ||
  Math.abs(defaultPair.restitution - 0.2) > 1e-9
) {
  throw new Error("materialPair default values are wrong");
}
const rubberPair = materialPair("rubber", "rubber");
if (
  Math.abs(rubberPair.friction - 0.9) > 1e-9 ||
  Math.abs(rubberPair.restitution - 0.6) > 1e-9
) {
  throw new Error("materialPair rubber values are wrong");
}
const iceRubberPair = materialPair("ice", "rubber");
if (
  Math.abs(iceRubberPair.friction - Math.sqrt(0.1 * 0.9)) > 1e-9 ||
  Math.abs(iceRubberPair.restitution - 0.6) > 1e-9
) {
  throw new Error("materialPair mixed values are wrong");
}
let unknownPairThrew = false;
try {
  materialPair("ice", "unknown");
} catch (error) {
  unknownPairThrew = error.message.startsWith("unknown material");
}
if (!unknownPairThrew) throw new Error("materialPair did not throw on an unknown material");

const defaultBounceWorld = createWorld(SEED, 960, 540);
const defaultLeft = makeFallingCircle(defaultBounceWorld, { x: 700, y: 200 }, 10);
const defaultRight = makeFallingCircle(defaultBounceWorld, { x: 713, y: 200 }, 10);
defaultLeft.velocity.x = 60;
defaultRight.velocity.x = -60;
const rubberBounceWorld = createWorld(SEED, 960, 540);
const rubberLeft = makeFallingCircle(rubberBounceWorld, { x: 700, y: 200 }, 10, 1, "rubber");
const rubberRight = makeFallingCircle(rubberBounceWorld, { x: 713, y: 200 }, 10, 1, "rubber");
rubberLeft.velocity.x = 60;
rubberRight.velocity.x = -60;
stepWorld(defaultBounceWorld);
stepWorld(rubberBounceWorld);
const defaultSeparation = defaultRight.velocity.x - defaultLeft.velocity.x;
const rubberSeparation = rubberRight.velocity.x - rubberLeft.velocity.x;
if (!(defaultSeparation > 0) || !(rubberSeparation > 0)) {
  throw new Error("a bounce pair did not separate after one tick");
}
if (!(rubberSeparation > defaultSeparation)) {
  throw new Error("the rubber pair did not separate faster than the default pair");
}

const rotationWorld = createWorld(SEED, 960, 540);
const rotationSquare = makePolygon(rotationWorld, { x: 700, y: 300 }, squareVertices);
const rotationCircle = makeFallingCircle(rotationWorld, { x: 684, y: 305 }, 10);
rotationCircle.velocity.x = 120;
stepWorld(rotationWorld);
if (!(Math.abs(rotationSquare.angularVelocity) > 1e-6)) {
  throw new Error("off-center contact did not change the square angular velocity");
}
stepWorld(rotationWorld);
if (!(Math.abs(rotationSquare.angle) > 1e-9)) {
  throw new Error("off-center contact did not change the square angle");
}

const stackWorld = createWorld(SEED, 960, 540);
const stackBottom = makePolygon(stackWorld, { x: 700, y: 530 }, squareVertices);
const stackTop = makePolygon(stackWorld, { x: 700, y: 510 }, squareVertices);
for (let tick = 0; tick < 300; tick += 1) stepWorld(stackWorld);
if (!stackBottom.sleeping || !stackTop.sleeping) {
  throw new Error("a settled stack did not sleep");
}
const bottomRest = { x: stackBottom.position.x, y: stackBottom.position.y };
const topRest = { x: stackTop.position.x, y: stackTop.position.y };
for (let tick = 0; tick < 60; tick += 1) stepWorld(stackWorld);
if (
  stackBottom.position.x !== bottomRest.x ||
  stackBottom.position.y !== bottomRest.y ||
  stackTop.position.x !== topRest.x ||
  stackTop.position.y !== topRest.y
) {
  throw new Error("a sleeping stack moved while held");
}
if (!stackBottom.sleeping || !stackTop.sleeping) {
  throw new Error("a held stack stopped sleeping");
}

const sleepSkipWorld = createWorld(SEED, 960, 540);
const sleepSkipped = makeFallingCircle(sleepSkipWorld, { x: 700, y: 300 }, 10);
sleepSkipped.sleeping = true;
stepWorld(sleepSkipWorld);
if (sleepSkipped.position.x !== 700 || sleepSkipped.position.y !== 300) {
  throw new Error("a sleeping body integrated");
}
if (!sleepSkipped.sleeping) throw new Error("a sleeping body woke without contact");

const sleepWakeWorld = createWorld(SEED, 960, 540);
const sleepTarget = makeFallingCircle(sleepWakeWorld, { x: 700, y: 530 }, 10);
sleepTarget.sleeping = true;
const sleepMover = makeFallingCircle(sleepWakeWorld, { x: 685, y: 530 }, 10);
sleepMover.velocity.x = 120;
stepWorld(sleepWakeWorld);
if (sleepTarget.sleeping) {
  throw new Error("a sleeping body did not wake on contact with a moving body");
}
if (!(sleepTarget.velocity.x > 0)) {
  throw new Error("a woken body did not receive the contact impulse");
}

const heldWorld = createWorld(SEED, 960, 540);
const held = makeFallingCircle(heldWorld, { x: 600, y: 525 }, 15);
const block = makeFallingCircle(heldWorld, { x: 650, y: 525 }, 15);
heldWorld.grab = { target: held, point: { x: 720, y: 525 } };
let heldContacted = false;
for (let tick = 0; tick < 180; tick += 1) {
  stepWorld(heldWorld);
  if (held.sleeping) throw new Error("the grab target slept while held");
  const heldContact = satContact(held, block);
  if (heldContact !== null) {
    heldContacted = true;
    if (heldContact.penetration > 0.5) {
      throw new Error("a held body overlapped a contacted body past the penetration bound");
    }
  }
}
if (!heldContacted) throw new Error("the held body never contacted the other body");

{
  const shapeCircle = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
  if (!outlineContains(shapeCircle, { x: 6, y: 0 })) throw new Error("circle outline does not contain an inside point");
  if (outlineContains(shapeCircle, { x: 11, y: 0 })) throw new Error("circle outline contains an outside point");
  const shapeSquare = {
    kind: "polygon",
    points: [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ],
  };
  if (!outlineContains(shapeSquare, { x: 5, y: 5 })) throw new Error("polygon outline does not contain an inside point");
  if (outlineContains(shapeSquare, { x: 15, y: 5 })) throw new Error("polygon outline contains an outside point");
  let badOutlineThrew = false;
  try {
    outlineContains({ kind: "triangle" }, { x: 0, y: 0 });
  } catch {
    badOutlineThrew = true;
  }
  if (!badOutlineThrew) throw new Error("an unknown outline kind did not throw");

  const hitScene = {
    particles: [
      { id: 1, position: { x: 0, y: 0 }, pinned: true },
      { id: 2, position: { x: 10, y: 0 }, pinned: false },
      { id: 3, position: { x: 20, y: 0 }, pinned: false },
    ],
    bodies: [{ id: 4, kind: "circle", position: { x: 0, y: 0 }, radius: 50 }],
  };
  const nearestHit = nearestGrabbable(hitScene, { x: 1, y: 0 });
  if (nearestHit === null || nearestHit.id !== 2) {
    throw new Error("nearestGrabbable did not prefer the nearest unpinned particle within its radius");
  }
  const bodyScene = {
    particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: false }],
    bodies: [{ id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 20 }],
  };
  const insideBody = nearestGrabbable(bodyScene, { x: 105, y: 100 });
  if (insideBody === null || insideBody.id !== 4) throw new Error("nearestGrabbable did not find a body inside its outline");
  if (nearestGrabbable(bodyScene, { x: 200, y: 200 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");
  if (nearestGrabbable(bodyScene, { x: 24, y: 0 })?.id !== 1) throw new Error("nearestGrabbable missed a particle at the 24 pixel radius");
  if (nearestGrabbable(bodyScene, { x: 25, y: 0 }) !== null) throw new Error("nearestGrabbable grabbed a particle outside the 24 pixel radius");
  const overlapBodies = {
    particles: [],
    bodies: [
      { id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 30 },
      { id: 5, kind: "circle", position: { x: 110, y: 100 }, radius: 30 },
    ],
  };
  const rankedBody = nearestGrabbable(overlapBodies, { x: 118, y: 100 });
  if (rankedBody === null || rankedBody.id !== 5) {
    throw new Error("nearestGrabbable did not rank overlapping bodies by outline-center distance");
  }

  const dragWorld = createWorld(SEED, 960, 540);
  const draggedBody = dragWorld.bodies[0];
  draggedBody.sleeping = true;
  const startX = draggedBody.position.x;
  const grabPoint = { x: startX + 200, y: draggedBody.position.y };
  recordEvent(dragWorld, { type: "grab", targetId: draggedBody.id, point: grabPoint });
  if (dragWorld.grab === null || dragWorld.grab.target !== draggedBody) {
    throw new Error("grab event did not target the body by id");
  }
  if (dragWorld.grab.point.x !== grabPoint.x || dragWorld.grab.point.y !== grabPoint.y) {
    throw new Error("grab event did not keep the grab point");
  }
  stepWorld(dragWorld);
  if (draggedBody.sleeping) throw new Error("grab event did not wake the body");
  if (!(draggedBody.position.x > startX)) throw new Error("grab pull did not move the body toward the point");
  if (!(draggedBody.position.x < grabPoint.x)) throw new Error("grab pull placed the body on the point");
  const movedPoint = { x: startX + 260, y: draggedBody.position.y };
  recordEvent(dragWorld, { type: "move", point: movedPoint });
  if (dragWorld.grab === null || dragWorld.grab.point.x !== movedPoint.x || dragWorld.grab.point.y !== movedPoint.y) {
    throw new Error("move event did not update the grab point");
  }
  recordEvent(dragWorld, { type: "release" });
  if (dragWorld.grab !== null) throw new Error("release event did not clear the grab");
  const recordedTypes = dragWorld.recordedEvents.map((event) => event.type);
  if (recordedTypes.join(",") !== "grab,move,release") throw new Error("drag events were not recorded in order");
  let missingTargetThrew = false;
  try {
    applyEvent(dragWorld, { tick: dragWorld.tick, type: "grab", targetId: 99999, point: { x: 0, y: 0 } });
  } catch {
    missingTargetThrew = true;
  }
  if (!missingTargetThrew) throw new Error("a grab event with an unknown target id did not throw");
  for (const type of ["move", "release"]) {
    let inactiveThrew = false;
    try {
      applyEvent(dragWorld, { tick: dragWorld.tick, type, point: { x: 0, y: 0 } });
    } catch {
      inactiveThrew = true;
    }
    if (!inactiveThrew) throw new Error(`${type} event without an active grab did not throw`);
  }

  const styleSource = readFileSync(new URL("./style.css", import.meta.url), "utf8");
  const backgroundMatch = styleSource.match(/body\s*\{[^}]*\bbackground:\s*(#[0-9a-fA-F]{6})/);
  if (backgroundMatch === null) throw new Error("the page background color is missing from style.css");
  for (const kind of ["pinnedParticle", "freeParticle", "constraint"]) {
    if (!(kind in KIND_COLORS)) throw new Error(`missing kind color for ${kind}`);
  }
  const palette = [
    ["background", backgroundMatch[1].toLowerCase()],
    ...Object.entries(KIND_COLORS).map(([name, color]) => [`kind ${name}`, color.toLowerCase()]),
    ...Object.entries(MATERIALS).map(([name, material]) => [`material ${name}`, material.color.toLowerCase()]),
  ];
  const seenColors = new Map();
  for (const [name, color] of palette) {
    if (seenColors.has(color)) throw new Error(`${name} shares color ${color} with ${seenColors.get(color)}`);
    seenColors.set(color, name);
  }

  const addBodyWorld = createWorld(SEED, 960, 540);
  const addBodyCount = addBodyWorld.bodies.length;
  const addBodyPoint = { x: 300, y: 200 };
  recordEvent(addBodyWorld, { type: "addBody", point: addBodyPoint });
  const addedBody = addBodyWorld.bodies[addBodyWorld.bodies.length - 1];
  if (addBodyWorld.bodies.length !== addBodyCount + 1) throw new Error("addBody event did not add one body");
  if (addedBody.position.x !== addBodyPoint.x || addedBody.position.y !== addBodyPoint.y) {
    throw new Error("addBody event did not place the body at the event point");
  }
  if (addedBody.radius !== 16 || addedBody.material !== "default") {
    throw new Error("addBody event did not create a radius 16 default-material body");
  }
  const addBodyRecorded = addBodyWorld.recordedEvents[addBodyWorld.recordedEvents.length - 1];
  if (addBodyRecorded.type !== "addBody" || addBodyRecorded.tick !== 0) {
    throw new Error("addBody event was not stamped and recorded");
  }

  const addClothWorld = createWorld(SEED, 960, 540);
  const clothReference = { nextId: 0, particles: [], constraints: [] };
  const clothOrigin = { x: 160, y: 90 };
  makeClothPatch(clothReference, clothOrigin, 4, 3, 20);
  if (clothReference.particles.length !== 12 || clothReference.constraints.length !== 17) {
    throw new Error("makeClothPatch did not build 12 particles and 17 constraints");
  }
  const addClothParticles = addClothWorld.particles.length;
  const addClothConstraints = addClothWorld.constraints.length;
  recordEvent(addClothWorld, { type: "addCloth", point: clothOrigin });
  if (addClothWorld.particles.length !== addClothParticles + 12) {
    throw new Error("addCloth event did not add 12 particles");
  }
  if (addClothWorld.constraints.length !== addClothConstraints + 17) {
    throw new Error("addCloth event did not add 17 constraints");
  }
  const firstClothParticle = addClothWorld.particles[addClothParticles];
  if (!firstClothParticle.pinned || firstClothParticle.position.x !== clothOrigin.x || firstClothParticle.position.y !== clothOrigin.y) {
    throw new Error("addCloth event did not pin the first particle at the event point");
  }
  if (addClothWorld.recordedEvents.length !== 1) throw new Error("addCloth event was not recorded once");
  const addClothRecorded = addClothWorld.recordedEvents[0];
  if (
    addClothRecorded.type !== "addCloth" ||
    addClothRecorded.tick !== 0 ||
    addClothRecorded.point.x !== clothOrigin.x ||
    addClothRecorded.point.y !== clothOrigin.y
  ) {
    throw new Error("addCloth event was not stamped and recorded");
  }

  const eraseWorld = createWorld(SEED, 960, 540);
  const erasedParticle = eraseWorld.particles.find(
    (particle) => particle.pinned && eraseWorld.constraints.some((constraint) => constraint.a === particle || constraint.b === particle),
  );
  if (erasedParticle === undefined) throw new Error("opening cloth has no constrained pinned particle");
  const referencingConstraints = eraseWorld.constraints.filter(
    (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
  ).length;
  const eraseParticles = eraseWorld.particles.length;
  const eraseConstraints = eraseWorld.constraints.length;
  eraseWorld.bodies[0].sleeping = true;
  recordEvent(eraseWorld, { type: "erase", targetId: erasedParticle.id });
  if (eraseWorld.particles.includes(erasedParticle) || eraseWorld.particles.length !== eraseParticles - 1) {
    throw new Error("erase event did not remove the targeted particle");
  }
  if (eraseWorld.constraints.length !== eraseConstraints - referencingConstraints) {
    throw new Error("erase event did not drop the constraints referencing the erased particle");
  }
  if (eraseWorld.constraints.some((constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle)) {
    throw new Error("erase event kept a constraint on the erased particle");
  }
  if (eraseWorld.bodies[0].sleeping) throw new Error("erase event did not wake a sleeping body");
  if (eraseWorld.recordedEvents.length !== 1) throw new Error("erase event was not recorded once");
  const eraseRecorded = eraseWorld.recordedEvents[0];
  if (eraseRecorded.type !== "erase" || eraseRecorded.targetId !== erasedParticle.id || eraseRecorded.tick !== 0) {
    throw new Error("erase event was not stamped and recorded");
  }
  let eraseUnknownThrew = false;
  const eraseRecordedBefore = eraseWorld.recordedEvents.length;
  try {
    recordEvent(eraseWorld, { type: "erase", targetId: 999999 });
  } catch {
    eraseUnknownThrew = true;
  }
  if (!eraseUnknownThrew) throw new Error("an erase event with an unknown target id did not throw");
  if (eraseWorld.recordedEvents.length !== eraseRecordedBefore) {
    throw new Error("a throwing erase event was recorded");
  }

  const eraseBodyWorld = createWorld(SEED, 960, 540);
  const erasedBody = eraseBodyWorld.bodies[0];
  const wokenBody = eraseBodyWorld.bodies[1];
  const eraseBodies = eraseBodyWorld.bodies.length;
  wokenBody.sleeping = true;
  eraseBodyWorld.grab = { target: erasedBody, point: { x: erasedBody.position.x, y: erasedBody.position.y } };
  recordEvent(eraseBodyWorld, { type: "erase", targetId: erasedBody.id });
  if (eraseBodyWorld.bodies.includes(erasedBody) || eraseBodyWorld.bodies.length !== eraseBodies - 1) {
    throw new Error("erase event did not remove the targeted body");
  }
  if (eraseBodyWorld.grab !== null) throw new Error("erase event did not clear a grab on the erased body");
  if (wokenBody.sleeping) throw new Error("erase event did not wake every remaining body");

  const eraseScene = {
    particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: true }],
    bodies: [{ id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 20 }],
  };
  const eraseParticleTarget = nearestErasable(eraseScene, { x: 10, y: 0 });
  if (eraseParticleTarget === null || eraseParticleTarget.id !== 1) {
    throw new Error("nearestErasable did not find a pinned particle within 24 pixels");
  }
  const eraseBodyTarget = nearestErasable(eraseScene, { x: 105, y: 100 });
  if (eraseBodyTarget === null || eraseBodyTarget.id !== 4) {
    throw new Error("nearestErasable did not find a body inside its outline");
  }
  if (nearestErasable(eraseScene, { x: 200, y: 200 }) !== null) {
    throw new Error("nearestErasable did not return null on empty space");
  }

  if (PAN_STEP !== 80) throw new Error("PAN_STEP is not 80 CSS pixels");
  const panCameraState = createCamera();
  panCamera(panCameraState, 1, 0);
  if (panCameraState.x !== 80 || panCameraState.y !== 0) {
    throw new Error("panCamera did not move x by 80 CSS pixels at zoom 1");
  }
  const zoomedPan = createCamera();
  zoomedPan.zoom = 2;
  panCamera(zoomedPan, 1, 0);
  if (zoomedPan.x !== 40 || zoomedPan.y !== 0) {
    throw new Error("panCamera did not move x by 80 divided by the zoom or changed y");
  }
  panCamera(zoomedPan, 0, 1);
  if (zoomedPan.x !== 40 || zoomedPan.y !== 40) {
    throw new Error("panCamera changed x on a vertical step or did not move y by 80 divided by the zoom");
  }
  const centered = viewCenter(createCamera(), 800, 600);
  if (centered.x !== 400 || centered.y !== 300) {
    throw new Error("viewCenter did not return the center of the default view");
  }
  const offsetCenter = viewCenter({ x: 10, y: 20, zoom: 2 }, 800, 600);
  if (offsetCenter.x !== 210 || offsetCenter.y !== 170) {
    throw new Error("viewCenter did not account for camera position and zoom");
  }

  const zoomViewWidth = 800;
  const zoomViewHeight = 600;
  const zoomCameraState = createCamera();
  const centerX = zoomCameraState.x + zoomViewWidth / (2 * zoomCameraState.zoom);
  const centerY = zoomCameraState.y + zoomViewHeight / (2 * zoomCameraState.zoom);
  zoomCamera(zoomCameraState, 1, zoomViewWidth, zoomViewHeight);
  if (Math.abs(zoomCameraState.zoom - 1.25) > 1e-9) {
    throw new Error("zoomCamera did not multiply zoom by 1.25 for one step");
  }
  if (
    Math.abs(zoomCameraState.x + zoomViewWidth / (2 * zoomCameraState.zoom) - centerX) > 1e-9 ||
    Math.abs(zoomCameraState.y + zoomViewHeight / (2 * zoomCameraState.zoom) - centerY) > 1e-9
  ) {
    throw new Error("zoomCamera did not hold the viewport center fixed");
  }
  zoomCamera(zoomCameraState, -1, zoomViewWidth, zoomViewHeight);
  if (Math.abs(zoomCameraState.zoom - 1) > 1e-9) {
    throw new Error("zoomCamera did not reverse a zoom-in step with one zoom-out step");
  }
  const clampedIn = createCamera();
  for (let step = 0; step < 20; step += 1) zoomCamera(clampedIn, 1, zoomViewWidth, zoomViewHeight);
  if (clampedIn.zoom !== 4) throw new Error("zoomCamera did not clamp repeated zoom-in steps at 4");
  const clampedOut = createCamera();
  for (let step = 0; step < 20; step += 1) zoomCamera(clampedOut, -1, zoomViewWidth, zoomViewHeight);
  if (clampedOut.zoom !== 0.5) throw new Error("zoomCamera did not clamp repeated zoom-out steps at 0.5");

  const resizedWorld = createWorld(SEED, 960, 540);
  const resizedBody = resizedWorld.bodies[0];
  const resizedRadius = bodyOutline(resizedBody).radius;
  resizedBody.position = { x: -50, y: 100 };
  resizedBody.velocity = { x: -10, y: 0 };
  resizeWorld(resizedWorld, 800, 600);
  if (resizedWorld.width !== 800 || resizedWorld.height !== 600) {
    throw new Error("resizeWorld did not set the world bounds");
  }
  if (resizedBody.position.x !== resizedRadius || resizedBody.position.y !== 100 || resizedBody.velocity.x !== 10) {
    throw new Error("resizeWorld did not clamp a body beyond the left edge at its radius");
  }
  resizedBody.position = { x: 1000, y: 100 };
  resizedBody.velocity = { x: 10, y: 0 };
  resizeWorld(resizedWorld, 800, 600);
  if (resizedBody.position.x !== 800 - resizedRadius || resizedBody.velocity.x !== -10) {
    throw new Error("resizeWorld did not clamp a body beyond the right edge at its radius");
  }
  resizedBody.position = { x: 400, y: -20 };
  resizedBody.velocity = { x: 0, y: -5 };
  resizeWorld(resizedWorld, 800, 600);
  if (resizedBody.position.y !== resizedRadius || resizedBody.position.x !== 400 || resizedBody.velocity.y !== 5) {
    throw new Error("resizeWorld did not clamp a body beyond the top edge at its radius");
  }
  resizedBody.position = { x: 400, y: 1000 };
  resizedBody.velocity = { x: 0, y: 5 };
  resizeWorld(resizedWorld, 800, 600);
  if (resizedBody.position.y !== 600 - resizedRadius || resizedBody.velocity.y !== -5) {
    throw new Error("resizeWorld did not clamp a body beyond the bottom edge at its radius");
  }
  resizedBody.position = { x: 300, y: 200 };
  resizedBody.velocity = { x: 3, y: 4 };
  resizeWorld(resizedWorld, 800, 600);
  if (
    resizedBody.position.x !== 300 ||
    resizedBody.position.y !== 200 ||
    resizedBody.velocity.x !== 3 ||
    resizedBody.velocity.y !== 4
  ) {
    throw new Error("resizeWorld changed a body already inside the bounds");
  }

  const trailWorld = createWorld(SEED, 960, 540);
  const trailBody = trailWorld.bodies[0];
  const trailParticle = trailWorld.particles[0];
  if (trailFor(trailBody).length !== 0 || trailFor(trailParticle).length !== 0) {
    throw new Error("a fresh world has trail points before any step");
  }
  stepWorld(trailWorld);
  const bodyTrailAfterOne = trailFor(trailBody);
  const particleTrailAfterOne = trailFor(trailParticle);
  if (
    bodyTrailAfterOne.length !== 1 ||
    bodyTrailAfterOne[0].x !== trailBody.position.x ||
    bodyTrailAfterOne[0].y !== trailBody.position.y
  ) {
    throw new Error("a body trail did not record its position after one step");
  }
  if (
    particleTrailAfterOne.length !== 1 ||
    particleTrailAfterOne[0].x !== trailParticle.position.x ||
    particleTrailAfterOne[0].y !== trailParticle.position.y
  ) {
    throw new Error("a particle trail did not record its position after one step");
  }
  for (let tick = 0; tick < TRAIL_LENGTH + 5; tick += 1) stepWorld(trailWorld);
  if (trailFor(trailBody).length !== TRAIL_LENGTH) throw new Error("a body trail did not cap at TRAIL_LENGTH");
  if (trailFor(trailParticle).length !== TRAIL_LENGTH) throw new Error("a particle trail did not cap at TRAIL_LENGTH");
  const lastBodyTrailPoint = trailFor(trailBody)[TRAIL_LENGTH - 1];
  if (lastBodyTrailPoint.x !== trailBody.position.x || lastBodyTrailPoint.y !== trailBody.position.y) {
    throw new Error("a body trail did not end at the current body position");
  }
  if (trailFor({}).length !== 0) throw new Error("trailFor returned points for an untracked item");

  const motionWorld = createWorld(SEED, 960, 540);
  const motionParticlesBefore = motionWorld.particles.map((particle) => ({ ...particle.position }));
  const motionBodiesBefore = motionWorld.bodies.map((body) => ({ ...body.position }));
  for (let tick = 0; tick < 60; tick += 1) stepWorld(motionWorld);
  let maxParticleMotion = 0;
  for (let index = 0; index < motionWorld.particles.length; index += 1) {
    const before = motionParticlesBefore[index];
    const after = motionWorld.particles[index].position;
    const moved = Math.hypot(after.x - before.x, after.y - before.y);
    if (moved > maxParticleMotion) maxParticleMotion = moved;
  }
  let maxBodyMotion = 0;
  for (let index = 0; index < motionWorld.bodies.length; index += 1) {
    const before = motionBodiesBefore[index];
    const after = motionWorld.bodies[index].position;
    const moved = Math.hypot(after.x - before.x, after.y - before.y);
    if (moved > maxBodyMotion) maxBodyMotion = moved;
  }
  if (!(maxParticleMotion > 0.5)) throw new Error("opening particles do not move in the first 60 ticks");
  if (!(maxBodyMotion > 0.5)) throw new Error("opening bodies do not move in the first 60 ticks");
  for (const movingBody of motionWorld.bodies) {
    const trail = trailFor(movingBody);
    if (trail.length !== TRAIL_LENGTH) throw new Error("an opening body trail did not fill TRAIL_LENGTH");
    const xs = trail.map((point) => point.x);
    const span = Math.max(...xs) - Math.min(...xs);
    if (!(span > 1)) throw new Error("an opening body trail has no visible horizontal span");
  }

  const clothWorld = createWorld(SEED, 960, 540);
  const clothParticleCount = clothWorld.particles.length;
  const clothConstraintCount = clothWorld.constraints.length;
  recordEvent(clothWorld, { type: "addCloth", point: { x: 160, y: 90 } });
  if (clothWorld.particles.length !== clothParticleCount + 12) {
    throw new Error("added cloth did not append 12 particles after the opening particles");
  }
  const addedPatch = clothWorld.particles.slice(clothParticleCount);
  const topRowBefore = addedPatch.slice(0, 4).map((particle) => ({ ...particle.position }));
  const bottomRightBefore = { ...addedPatch[11].position };
  for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
  for (let index = 0; index < 4; index += 1) {
    const particle = addedPatch[index];
    if (particle.position.x !== topRowBefore[index].x || particle.position.y !== topRowBefore[index].y) {
      throw new Error("an added cloth top-row particle moved off its pin");
    }
  }
  const bottomRightMoved = Math.hypot(
    addedPatch[11].position.x - bottomRightBefore.x,
    addedPatch[11].position.y - bottomRightBefore.y,
  );
  if (!(bottomRightMoved > 1)) throw new Error("an added cloth patch did not swing in its first 60 ticks");
  for (let tick = clothWorld.tick; tick < 2400; tick += 1) stepWorld(clothWorld);
  const clothBefore = addedPatch.map((particle) => ({ ...particle.position }));
  for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
  let maxAddedMotion = 0;
  for (let index = 0; index < addedPatch.length; index += 1) {
    const after = addedPatch[index].position;
    const moved = Math.hypot(after.x - clothBefore[index].x, after.y - clothBefore[index].y);
    if (moved > maxAddedMotion) maxAddedMotion = moved;
  }
  if (!(maxAddedMotion > 0.5)) throw new Error("an added cloth patch stopped moving by tick 2400");
  const erasedCorner = addedPatch[8];
  const constraintsBeforeErase = clothWorld.constraints.length;
  recordEvent(clothWorld, { type: "erase", targetId: erasedCorner.id });
  const remainingPatch = addedPatch.filter((particle) => particle !== erasedCorner);
  if (remainingPatch.length !== 11 || remainingPatch.some((particle) => !clothWorld.particles.includes(particle))) {
    throw new Error("erasing the bottom-left corner removed more than that particle from the patch");
  }
  if (clothWorld.particles.length !== clothParticleCount + 11) {
    throw new Error("erasing the bottom-left corner left the wrong particle total");
  }
  if (clothWorld.constraints.length !== constraintsBeforeErase - 2) {
    throw new Error("erasing the bottom-left corner left the wrong constraint total");
  }
  const remainingBefore = remainingPatch.map((particle) => ({ ...particle.position }));
  for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
  let maxRemainingMotion = 0;
  for (let index = 0; index < remainingPatch.length; index += 1) {
    const after = remainingPatch[index].position;
    const moved = Math.hypot(after.x - remainingBefore[index].x, after.y - remainingBefore[index].y);
    if (moved > maxRemainingMotion) maxRemainingMotion = moved;
  }
  if (!(maxRemainingMotion > 0.5)) throw new Error("the remaining added cloth stopped moving after erasing the corner");
}

function buildPreset(name) {
  const preset = PRESETS.find((candidate) => candidate.name === name);
  if (preset === undefined) throw new Error(`missing preset ${name}`);
  const world = createWorld(SEED, 960, 540);
  preset.build(world);
  return world;
}

if (PRESETS.length !== 6) throw new Error(`expected six presets, found ${PRESETS.length}`);
for (const preset of PRESETS) {
  const left = createWorld(SEED, 960, 540);
  const right = createWorld(SEED, 960, 540);
  preset.build(left);
  preset.build(right);
  if (left.particles.length === 0 && left.bodies.length === 0) {
    throw new Error(`preset ${preset.name} built an empty world`);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} builds differently on two runs`);
  }
  for (let tick = 0; tick < 30; tick += 1) {
    stepWorld(left);
    stepWorld(right);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} diverges after stepping`);
  }
}

const stress = buildPreset("Stress");
if (stress.bodies.length !== 2000) throw new Error(`Stress placed ${stress.bodies.length} bodies`);

const resetPreset = "Cloth drape";
const zero = snapshot(buildPreset(resetPreset));
const running = buildPreset(resetPreset);
for (let tick = 0; tick < 600; tick += 1) stepWorld(running);
const runningSnapshot = snapshot(running);
let maxDisplacement = 0;
for (let index = 0; index < zero.particles.length; index += 1) {
  const dx = runningSnapshot.particles[index].x - zero.particles[index].x;
  const dy = runningSnapshot.particles[index].y - zero.particles[index].y;
  maxDisplacement = Math.max(maxDisplacement, Math.hypot(dx, dy));
}
if (!(maxDisplacement > 5)) {
  throw new Error(`${resetPreset} displaced at most ${maxDisplacement} px before reset`);
}
const reset = buildPreset(resetPreset);
if (JSON.stringify(snapshot(reset)) !== JSON.stringify(zero)) {
  throw new Error(`reset of ${resetPreset} did not reproduce its tick zero positions`);
}

const opening = buildPreset("Opening");
const openingPinned = opening.particles.filter((particle) => particle.pinned);
if (openingPinned.length === 0) throw new Error("Opening preset has no pinned particle");
const openingZero = snapshot(opening);
for (let tick = 0; tick < 60; tick += 1) stepWorld(opening);
const openingNow = snapshot(opening);
for (let index = 0; index < opening.particles.length; index += 1) {
  if (!opening.particles[index].pinned) continue;
  if (
    openingNow.particles[index].x !== openingZero.particles[index].x ||
    openingNow.particles[index].y !== openingZero.particles[index].y
  ) {
    throw new Error("an Opening preset pinned particle moved");
  }
}
let openingMotion = 0;
for (let index = 0; index < opening.particles.length; index += 1) {
  if (opening.particles[index].kind !== "cloth" || opening.particles[index].pinned) continue;
  const dx = openingNow.particles[index].x - openingZero.particles[index].x;
  const dy = openingNow.particles[index].y - openingZero.particles[index].y;
  openingMotion = Math.max(openingMotion, Math.hypot(dx, dy));
}
if (!(openingMotion > 1)) throw new Error(`Opening preset cloth moved ${openingMotion} px`);

const stack = buildPreset("Stack corner");
if (stack.bodies.length !== 25) throw new Error(`Stack corner placed ${stack.bodies.length} bodies`);
if (!stack.bodies.every((body) => body.sleeping === true)) {
  throw new Error("Stack corner bodies do not start asleep");
}
const stackZero = snapshot(stack);
for (let tick = 0; tick < 600; tick += 1) stepWorld(stack);
if (JSON.stringify(snapshot(stack)) !== JSON.stringify(stackZero)) {
  throw new Error("Stack corner bodies moved while resting");
}
const levelCounts = new Map();
const roundedPositions = new Set();
for (const body of stack.bodies) {
  const y = Math.round(body.position.y);
  levelCounts.set(y, (levelCounts.get(y) ?? 0) + 1);
  roundedPositions.add(`${Math.round(body.position.x)},${y}`);
}
if (levelCounts.size !== 5 || [...levelCounts.values()].some((count) => count !== 5)) {
  throw new Error("Stack corner bodies do not form five rows of five");
}
if (roundedPositions.size !== 25) {
  throw new Error(`Stack corner holds ${roundedPositions.size} distinct positions`);
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}

const isolatedSource = buildPreset("Cloth drape");
const isolatedSerialized = serializeWorld(isolatedSource);
const isolatedCanonical = canonical(isolatedSerialized);
isolatedSource.particles[0].position.x += 1;
if (canonical(isolatedSerialized) !== isolatedCanonical) {
  throw new Error("serialized scenario changes when the source world mutates");
}

const stepped = buildPreset("Cloth drape");
for (let tick = 0; tick < 40; tick += 1) stepWorld(stepped);
const serialized = JSON.parse(JSON.stringify(serializeWorld(stepped)));
const restored = deserializeWorld(serialized);
if ("grab" in serialized || "recordedEvents" in serialized) {
  throw new Error("saved scenario carries grab or recordedEvents");
}
if (canonical(serializeWorld(restored)) !== canonical(serialized)) {
  throw new Error("scenario round trip does not match");
}
if (restored.grab !== null || restored.recordedEvents.length !== 0) {
  throw new Error("restored world holds grab or recorded events");
}
for (const constraint of restored.constraints) {
  if (!restored.particles.includes(constraint.a) || !restored.particles.includes(constraint.b)) {
    throw new Error("restored constraint endpoint is not a particle of the restored world");
  }
}
for (let tick = 0; tick < 40; tick += 1) {
  stepWorld(stepped);
  stepWorld(restored);
}
if (JSON.stringify(snapshot(stepped)) !== JSON.stringify(snapshot(restored))) {
  throw new Error("restored world diverges from the original after stepping");
}

const scenarioWorld = buildPreset("Cloth drape");
for (let tick = 0; tick < 25; tick += 1) stepWorld(scenarioWorld);
const envelope = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, true, "Cloth drape")));
const restoredScenario = deserializeScenario(envelope);
if (canonical(serializeWorld(restoredScenario.world)) !== canonical(serializeWorld(scenarioWorld))) {
  throw new Error("scenario envelope round trip does not match");
}
if (restoredScenario.paused !== true) throw new Error("scenario envelope lost the paused state");
if (restoredScenario.preset !== "Cloth drape") throw new Error("scenario envelope lost the preset name");
const playingEnvelope = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, false, "Cloth drape")));
const restoredPlaying = deserializeScenario(playingEnvelope);
if (restoredPlaying.paused !== false) throw new Error("scenario envelope lost the playing state");
if (restoredPlaying.preset !== "Cloth drape") throw new Error("scenario envelope lost the playing preset name");
if (canonical(serializeWorld(restoredPlaying.world)) !== canonical(serializeWorld(scenarioWorld))) {
  throw new Error("playing scenario envelope round trip does not match");
}
expectThrow("bad version envelope", () => deserializeScenario({ ...envelope, version: 99 }));
expectThrow("non-numeric seed", () => deserializeScenario({ ...envelope, seed: "bad" }));
expectThrow("non-boolean paused", () => deserializeScenario({ ...envelope, paused: "yes" }));
expectThrow("missing preset", () => deserializeScenario({ ...envelope, preset: undefined }));

const slotBacking = new Map();
const slotStorage = {
  getItem(key) {
    return slotBacking.has(key) ? slotBacking.get(key) : null;
  },
  setItem(key, value) {
    slotBacking.set(key, String(value));
  },
};
const slotScenario = JSON.parse(JSON.stringify(serializeScenario(scenarioWorld, false, "Cloth drape")));
const savedName = saveSlot(slotStorage, "  first  ", slotScenario);
if (savedName !== "first") throw new Error(`saveSlot returned ${savedName}`);
saveSlot(slotStorage, "second", slotScenario);
const names = listSlotNames(slotStorage);
if (JSON.stringify(names) !== JSON.stringify(["first", "second"])) {
  throw new Error(`slot names are ${JSON.stringify(names)}`);
}
if (canonical(loadSlot(slotStorage, "first")) !== canonical(slotScenario)) {
  throw new Error("loaded slot scenario differs from the saved scenario");
}
expectThrow("missing slot", () => loadSlot(slotStorage, "missing"));
expectThrow("blank slot name", () => saveSlot(slotStorage, "   ", slotScenario));
if (saveSlot(slotStorage, "__proto__", slotScenario) !== "__proto__") {
  throw new Error("saveSlot did not return the proto-named slot");
}
if (!listSlotNames(slotStorage).includes("__proto__")) {
  throw new Error("proto-named slot is not listed");
}
if (canonical(loadSlot(slotStorage, "__proto__")) !== canonical(slotScenario)) {
  throw new Error("loaded proto-named slot differs from the saved scenario");
}
slotStorage.setItem("physics-playground.slots", "{not json");
expectThrow("corrupt slot JSON", () => listSlotNames(slotStorage));
slotStorage.setItem("physics-playground.slots", "[]");
expectThrow("non-object slot data", () => listSlotNames(slotStorage));

const replayRun = buildPreset("Cloth drape");
const replayParticle = replayRun.particles.find((particle) => !particle.pinned);
recordEvent(replayRun, { type: "pin", targetId: replayParticle.id });
for (let tick = 0; tick < 15; tick += 1) stepWorld(replayRun);
recordEvent(replayRun, { type: "unpin", targetId: replayParticle.id });
for (let tick = 0; tick < 25; tick += 1) stepWorld(replayRun);
const record = createReplayRecord(replayRun, "Cloth drape");
if (record.seed !== SEED) throw new Error(`replay record seed is ${record.seed}`);
if (record.preset !== "Cloth drape") throw new Error(`replay record preset is ${record.preset}`);
if (record.events.length !== 2) throw new Error(`replay record holds ${record.events.length} events`);
if (record.events[0].tick !== 0 || record.events[0].type !== "pin" || record.events[0].targetId !== replayParticle.id) {
  throw new Error("replay record first event does not match the recorded pin");
}
if (
  record.events[1].tick !== 15 ||
  record.events[1].type !== "unpin" ||
  record.events[1].targetId !== replayParticle.id
) {
  throw new Error("replay record second event does not match the recorded unpin");
}
const replayed = replayWorld(record, 960, 540, 40);
const replayedAgain = replayWorld(record, 960, 540, 40);
if (replayed.tick !== 40 || replayedAgain.tick !== 40) {
  throw new Error(`replayed worlds are at ticks ${replayed.tick} and ${replayedAgain.tick}`);
}
if (JSON.stringify(snapshot(replayed)) !== JSON.stringify(snapshot(replayRun))) {
  throw new Error("replayed positions differ from the recorded run at tick 40");
}
if (JSON.stringify(snapshot(replayedAgain)) !== JSON.stringify(snapshot(replayed))) {
  throw new Error("two replays of one record differ at tick 40");
}
if (canonical(createReplayRecord(replayed, "Cloth drape")) !== canonical(record)) {
  throw new Error("replayed world does not keep the record's events");
}
if (replayed.recordedEvents.length !== record.events.length) {
  throw new Error(`replayed world kept ${replayed.recordedEvents.length} events`);
}
for (let index = 0; index < record.events.length; index += 1) {
  if (replayed.recordedEvents[index] === record.events[index]) {
    throw new Error(`replayed event ${index} is shared with the replay record`);
  }
}
const atTarget = replayWorld(record, 960, 540, 15);
const targetParticle = atTarget.particles.find((particle) => particle.id === replayParticle.id);
if (targetParticle === undefined || targetParticle.pinned) {
  throw new Error("event stamped at the target tick did not apply before replay returned");
}
if (atTarget.recordedEvents.length !== 2) {
  throw new Error(`replay at the target tick kept ${atTarget.recordedEvents.length} events`);
}

const batched = createWorld(SEED, 960, 540);
const spread = createWorld(SEED, 960, 540);
const batchedClock = { accumulator: 0 };
const spreadClock = { accumulator: 0 };
let batchedTicks = 0;
let spreadTicks = 0;
for (let frame = 0; frame < 14; frame += 1) {
  batchedTicks += advanceClock(batchedClock, 0.02, () => stepWorld(batched));
}
for (let frame = 0; frame < 7; frame += 1) {
  spreadTicks += advanceClock(spreadClock, 0.04, () => stepWorld(spread));
}
if (batchedTicks === 0 || batchedTicks !== spreadTicks) {
  throw new Error(`elapsed batches ran ${batchedTicks} and ${spreadTicks} ticks`);
}
const batchedState = snapshot(batched);
const spreadState = snapshot(spread);
for (let index = 0; index < batchedState.particles.length; index += 1) {
  if (JSON.stringify(batchedState.particles[index]) !== JSON.stringify(spreadState.particles[index])) {
    throw new Error(`particle ${index} differs between elapsed batches at tick ${batched.tick}`);
  }
}
for (let index = 0; index < batchedState.bodies.length; index += 1) {
  if (JSON.stringify(batchedState.bodies[index]) !== JSON.stringify(spreadState.bodies[index])) {
    throw new Error(`body ${index} differs between elapsed batches at tick ${batched.tick}`);
  }
}

const capClock = { accumulator: 0 };
const capTicks = advanceClock(capClock, 0.25, () => {});
if (capTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`a 0.25 second frame ran ${capTicks} ticks instead of ${MAX_CATCHUP_TICKS}`);
}
if (capClock.accumulator !== 0) throw new Error("the catch-up cap kept leftover accumulator time");

const stepStats = { stepMs: 0, samples: [] };
for (let sample = 1; sample <= 60; sample += 1) recordStepMs(stepStats, sample);
if (Math.abs(stepStats.stepMs - 30.5) > 1e-9 || stepStats.samples.length !== 60) {
  throw new Error("the step-time mean does not cover 60 samples");
}
recordStepMs(stepStats, 120);
if (Math.abs(stepStats.stepMs - 1949 / 60) > 1e-9 || stepStats.samples.length !== 60) {
  throw new Error("the step-time mean did not drop the oldest sample");
}

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const ariaLabel = (attributes) => {
  const match = /\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attributes);
  return match ? (match[1] ?? match[2]).trim() : "";
};
let controlCount = 0;
for (const match of html.matchAll(/<(button|select)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<input\b([^>]*)>/gi)) {
  controlCount += 1;
  const tag = match[1] ? match[1].toLowerCase() : "input";
  const attributes = match[1] ? match[2] : match[4];
  const label = ariaLabel(attributes);
  const text = match[1] ? match[3].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() : "";
  if (!label && !text) {
    throw new Error(`control <${tag}>${attributes.trim() ? ` ${attributes.trim()}` : ""} has neither text nor aria-label`);
  }
}
if (controlCount === 0) throw new Error("index.html contains no button, select or input control");
console.log("ok");
