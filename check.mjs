// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, presets, scenarios and replay.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { clampBodiesInside, clearTrails, createWorld, stepWorld, SEED, FIXED_DT, SUBSTEPS, TRAIL_LENGTH, VIEW_FLOOR_MARGIN, worldHeightForView, serializeWorld, deserializeWorld, SCENARIO_VERSION } from "./js/world.js";
import { PRESETS, saveScenario, loadScenario, parseScenario, replayScenario } from "./js/scenarios.js";
import { distance } from "./js/vec2.js";
import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygon, MATERIALS, stepRigidBodies } from "./js/bodies.js";
import { candidatePairs } from "./js/spatial-hash.js";
import { findContacts } from "./js/narrowphase.js";
import { resolveContacts } from "./js/solver.js";
import {
  ADD_BODY_RADIUS,
  ADD_CLOTH_COLUMNS,
  ADD_CLOTH_ROWS,
  recordEvent,
  applyEvent,
} from "./js/events.js";
import {
  clampCamera,
  createCamera,
  createKeyboardTools,
  createPointerTools,
  CURSOR_STEP,
  nearestErasable,
  nearestGrabbable,
  outlineContains,
  panCamera,
  screenToWorld,
  ZOOM_FACTOR,
  ZOOM_MAX,
  zoomCamera,
} from "./js/interaction.js";
import { drawWorld, GRAB_MARK_COLOR, KIND_COLORS, SHAPE_COLOR, TRAIL_COLOR } from "./js/render.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({
      ...body.position,
      velocity: { ...body.velocity },
      angle: body.angle,
      angularVelocity: body.angularVelocity,
      sleeping: body.sleeping,
    })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const rngA = createRng(SEED);
const rngB = createRng(SEED);
for (let draw = 0; draw < 3; draw += 1) {
  const valueA = rngA.next();
  const valueB = rngB.next();
  if (valueA !== valueB) throw new Error("same seed generators return different values");
  if (!(valueA >= 0 && valueA < 1)) throw new Error("seeded generator value is outside [0, 1)");
}
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const tickZero = first.particles.map((particle) => ({ ...particle.position }));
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
// The same tick count reached through different elapsed batches gives identical positions.
const batchedSingle = createWorld(SEED, 960, 540);
const batchedWide = createWorld(SEED, 960, 540);
const clockSingle = { accumulator: 0 };
const clockWide = { accumulator: 0 };
for (let frame = 0; frame < 120; frame += 1) {
  advanceClock(clockSingle, FIXED_DT, () => stepWorld(batchedSingle));
}
for (let frame = 0; frame < 30; frame += 1) {
  advanceClock(clockWide, 4 * FIXED_DT, () => stepWorld(batchedWide));
}
if (batchedSingle.tick !== 120 || batchedWide.tick !== 120) {
  throw new Error(`batched clocks ran ${batchedSingle.tick} and ${batchedWide.tick} ticks`);
}
const singleSnapshot = snapshot(batchedSingle);
const wideSnapshot = snapshot(batchedWide);
for (let index = 0; index < singleSnapshot.particles.length; index += 1) {
  if (JSON.stringify(singleSnapshot.particles[index]) !== JSON.stringify(wideSnapshot.particles[index])) {
    throw new Error(`batched particle ${index} differs`);
  }
}
for (let index = 0; index < singleSnapshot.bodies.length; index += 1) {
  if (JSON.stringify(singleSnapshot.bodies[index]) !== JSON.stringify(wideSnapshot.bodies[index])) {
    throw new Error(`batched body ${index} differs`);
  }
}

// One long elapsed span runs exactly the catch-up cap and drops the leftover.
const cappedClock = { accumulator: 0 };
const cappedTicks = advanceClock(cappedClock, 0.25, () => {});
if (cappedTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`elapsed 0.25 seconds ran ${cappedTicks} ticks past the cap`);
}
if (cappedClock.accumulator !== 0) {
  throw new Error("the capped clock carries leftover time");
}

// The rolling mean covers the last 60 samples.
const stepStats = { stepMs: 0, samples: [] };
for (let sample = 0; sample < 60; sample += 1) recordStepMs(stepStats, 10);
if (stepStats.stepMs !== 10 || stepStats.samples.length !== 60) {
  throw new Error(`rolling mean over 60 samples reported ${stepStats.stepMs}`);
}
recordStepMs(stepStats, 70);
if (stepStats.samples.length !== 60 || Math.abs(stepStats.stepMs - 11) > 1e-9) {
  throw new Error(`rolling mean past 60 samples reported ${stepStats.stepMs}`);
}

const fallWorld = createWorld(SEED, 960, 540);
const fallStarts = fallWorld.bodies.map((body) => body.position.y);
for (let tick = 0; tick < 240; tick += 1) stepWorld(fallWorld);
for (let index = 0; index < fallWorld.bodies.length; index += 1) {
  const body = fallWorld.bodies[index];
  if (!(body.position.y > fallStarts[index] + 20)) {
    throw new Error(`opening circle ${index} has moved 20 units or fewer from its start at tick 240`);
  }
  if (!(body.position.y + body.radius < fallWorld.height)) {
    throw new Error(`opening circle ${index} has reached the floor at tick 240`);
  }
}
const makerWorld = createWorld(SEED, 960, 540);
const makerBody = makeFallingCircle(makerWorld, { x: 100, y: 100 }, 20, 2);
const expectedMass = 2 * Math.PI * 400;
const expectedInertia = 0.5 * expectedMass * 400;
if (makerBody.density !== 2) throw new Error("rigid circle density differs from the passed value");
if (Math.abs(makerBody.mass - expectedMass) > 1e-9 * expectedMass) {
  throw new Error("rigid circle mass differs from density times pi times radius squared");
}
if (Math.abs(makerBody.inertia - expectedInertia) > 1e-9 * expectedInertia) {
  throw new Error("rigid circle inertia differs from one half times mass times radius squared");
}
if (makerBody.angle !== 0 || makerBody.angularVelocity !== 0) {
  throw new Error("rigid circle angle or angular velocity is not zero");
}

const floorWorld = createWorld(SEED, 960, 540);
const floorBody = makeFallingCircle(floorWorld, { x: 200, y: 520 }, 20);
floorBody.velocity.x = 60;
floorBody.angularVelocity = 0;
for (let tick = 0; tick < 10; tick += 1) stepWorld(floorWorld);
const slipAfterTenTicks = Math.abs(
  floorBody.velocity.x - floorBody.angularVelocity * floorBody.radius,
);
if (!(slipAfterTenTicks < 30)) throw new Error("floor friction leaves the slip magnitude at 30 or above");
if (!(floorBody.angularVelocity > 0)) throw new Error("floor friction leaves angular velocity at zero or below");
for (let tick = 0; tick < 590; tick += 1) stepWorld(floorWorld);
if (Math.abs(floorBody.position.y - (540 - 20)) > 1e-9) {
  throw new Error("floor body center is not one radius above the floor at tick 600");
}
if (floorBody.velocity.y !== 0) throw new Error("floor body vertical velocity is not zero at tick 600");
const squareVertices = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const polygonWorld = createWorld(SEED, 960, 540);
const polygonBody = makePolygon(polygonWorld, { x: 100, y: 100 }, squareVertices, 2);
if (Math.abs(polygonBody.mass - 800) > 1e-9 * 800) {
  throw new Error("polygon mass differs from density times polygon area");
}
const expectedPolygonInertia = 800 * 800 / 12;
if (Math.abs(polygonBody.inertia - expectedPolygonInertia) > 1e-9 * expectedPolygonInertia) {
  throw new Error("polygon inertia differs from the polygon inertia formula");
}
if (Math.abs(polygonBody.boundingRadius - Math.sqrt(200)) > 1e-9) {
  throw new Error("polygon bounding radius differs from the farthest vertex distance");
}
const outline = bodyOutline(polygonBody);
if (outline.length !== 4 || outline[0].x !== 90 || outline[0].y !== 90) {
  throw new Error("polygon outline differs from the world space vertices");
}
polygonBody.angle = Math.PI / 2;
const rotatedOutline = bodyOutline(polygonBody);
if (Math.abs(rotatedOutline[0].x - 110) > 1e-9 || Math.abs(rotatedOutline[0].y - 90) > 1e-9) {
  throw new Error("rotated polygon outline differs from the rotated first vertex");
}
polygonBody.angle = 0;
if (bodyOutline(makerBody) !== null) throw new Error("circle outline is not null");

const polygonFloorWorld = createWorld(SEED, 960, 540);
polygonFloorWorld.bodies.length = 0;
const polygonFloorBody = makePolygon(polygonFloorWorld, { x: 200, y: 535 }, squareVertices);
polygonFloorBody.velocity = { x: 80, y: 100 };
polygonFloorBody.angularVelocity = 2;
// The initial angle offsets the angle advance in the single step, so the landing edge is flat.
polygonFloorBody.angle = -2 * 0.99 * (1 / 240);
stepRigidBodies(polygonFloorWorld, 1 / 240);
if (!(polygonFloorBody.velocity.y < 0)) throw new Error("polygon floor normal impulse leaves vertical velocity at zero or above");
if (!(polygonFloorBody.velocity.x < 75)) throw new Error("polygon floor friction leaves horizontal velocity at 75 or above");
if (!(polygonFloorBody.angularVelocity > 2)) throw new Error("polygon floor friction leaves angular velocity at 2 or below");

const satWorld = createWorld(SEED, 960, 540);
const squareA = makePolygon(satWorld, { x: 200, y: 200 }, squareVertices);
const squareB = makePolygon(satWorld, { x: 215, y: 200 }, squareVertices);
const circleA = makeFallingCircle(satWorld, { x: 400, y: 200 }, 15);
const circleB = makeFallingCircle(satWorld, { x: 425, y: 200 }, 15);
const squareC = makePolygon(satWorld, { x: 600, y: 200 }, squareVertices);
const circleC = makeFallingCircle(satWorld, { x: 618, y: 200 }, 10);
const distantA = makePolygon(satWorld, { x: 800, y: 200 }, squareVertices);
const distantB = makePolygon(satWorld, { x: 850, y: 200 }, squareVertices);
const satContacts = findContacts(satWorld);
const squareContact = satContacts.find((contact) => contact.a === squareA && contact.b === squareB);
if (!squareContact) throw new Error("overlapping squares report no contact");
if (Math.abs(squareContact.normal.x - 1) > 1e-9 || Math.abs(squareContact.normal.y) > 1e-9) {
  throw new Error("square contact normal differs from the direction from a to b");
}
if (Math.abs(squareContact.depth - 5) > 1e-9) throw new Error("square contact depth differs from 5");
const circleContact = satContacts.find((contact) => contact.a === circleA && contact.b === circleB);
if (!circleContact) throw new Error("overlapping circles report no contact");
if (Math.abs(circleContact.depth - 5) > 1e-9) throw new Error("circle contact depth differs from 5");
if (Math.abs(circleContact.normal.x - 1) > 1e-9 || Math.abs(circleContact.normal.y) > 1e-9) {
  throw new Error("circle contact normal differs from the direction from a to b");
}
const squareCircleContact = satContacts.find(
  (contact) =>
    (contact.a === squareC && contact.b === circleC) ||
    (contact.a === circleC && contact.b === squareC),
);
if (!squareCircleContact) throw new Error("overlapping square and circle report no contact");
if (Math.abs(squareCircleContact.depth - 2) > 1e-9) {
  throw new Error("square and circle contact depth differs from 2");
}
if (Math.abs(squareCircleContact.point.x - 609) > 1e-9 || Math.abs(squareCircleContact.point.y - 195) > 1e-9) {
  throw new Error("square and circle contact point differs from (609, 195)");
}
if (satContacts.some((contact) => contact.a === distantA && contact.b === distantB)) {
  throw new Error("separated squares report a contact");
}
const satPairs = candidatePairs(satWorld);
if (!satPairs.some(([a, b]) => a === squareA && b === squareB)) {
  throw new Error("candidate pairs lack the overlapping square pair");
}
if (satPairs.some(([a, b]) => a === distantA && b === distantB)) {
  throw new Error("candidate pairs hold the separated square pair");
}
const reversedCircle = makeFallingCircle(satWorld, { x: 692, y: 200 }, 10);
const reversedSquare = makePolygon(satWorld, { x: 710, y: 200 }, squareVertices);
const reversedContact = findContacts(satWorld).find(
  (contact) => contact.a === reversedCircle && contact.b === reversedSquare,
);
if (!reversedContact) throw new Error("reversed circle and polygon pair reports no contact in creation order");
if (Math.abs(reversedContact.depth - 2) > 1e-9) throw new Error("reversed circle and polygon contact depth differs from 2");
if (Math.abs(reversedContact.point.x - 701) > 1e-9 || Math.abs(reversedContact.point.y - 195) > 1e-9) {
  throw new Error("reversed circle and polygon contact point differs from (701, 195)");
}
const rotatedA = makePolygon(satWorld, { x: 200, y: 400 }, squareVertices);
const rotatedB = makePolygon(satWorld, { x: 215, y: 400 }, squareVertices);
rotatedA.angle = Math.PI / 4;
rotatedB.angle = Math.PI / 4;
const rotatedContact = findContacts(satWorld).find(
  (contact) => contact.a === rotatedA && contact.b === rotatedB,
);
if (!rotatedContact) throw new Error("rotated square pair reports no contact");
if (Math.abs(rotatedContact.depth - (20 - 15 / Math.SQRT2)) >= 1e-6) {
  throw new Error("rotated square contact depth differs from 20 minus 15 over sqrt 2");
}
if (!(rotatedContact.normal.x > 0)) throw new Error("rotated square contact normal x is not positive");
if (Math.abs(Math.abs(rotatedContact.normal.x) - 1 / Math.SQRT2) >= 1e-6) {
  throw new Error("rotated square contact normal x differs from 1 over sqrt 2 in magnitude");
}
if (Math.abs(Math.abs(rotatedContact.normal.y) - 1 / Math.SQRT2) >= 1e-6) {
  throw new Error("rotated square contact normal y differs from 1 over sqrt 2 in magnitude");
}
const sleepingGuardWorld = createWorld(SEED, 960, 540);
sleepingGuardWorld.bodies.length = 0;
const sleepingGuardBody = makeFallingCircle(sleepingGuardWorld, { x: 5, y: 100 }, 20);
sleepingGuardBody.velocity = { x: -50, y: 0 };
sleepingGuardBody.sleeping = true;
stepWorld(sleepingGuardWorld);
if (sleepingGuardBody.position.x !== 5) throw new Error("sleeping body position x moves at the wall");
if (sleepingGuardBody.velocity.x !== -50) throw new Error("sleeping body velocity x changes at the wall");
const pruneWorld = createWorld(SEED, 960, 540);
pruneWorld.bodies.length = 0;
const pruneSleepingA = makePolygon(pruneWorld, { x: 200, y: 200 }, squareVertices);
const pruneSleepingB = makePolygon(pruneWorld, { x: 210, y: 200 }, squareVertices);
const pruneSleepingC = makePolygon(pruneWorld, { x: 400, y: 200 }, squareVertices);
const pruneAwakeD = makePolygon(pruneWorld, { x: 410, y: 200 }, squareVertices);
pruneSleepingA.sleeping = true;
pruneSleepingB.sleeping = true;
pruneSleepingC.sleeping = true;
const pruneContacts = findContacts(pruneWorld);
if (pruneContacts.some((contact) => contact.a.sleeping && contact.b.sleeping)) {
  throw new Error("two sleeping bodies report a contact");
}
if (!pruneContacts.some((contact) => contact.a === pruneSleepingC && contact.b === pruneAwakeD)) {
  throw new Error("sleeping and awake pair reports no contact");
}

const hashWorld = createWorld(SEED, 2200, 2200);
hashWorld.bodies.length = 0;
for (let index = 0; index < 100; index += 1) {
  const center = { x: 100 + (index % 10) * 200, y: 100 + Math.floor(index / 10) * 200 };
  makeFallingCircle(hashWorld, center, 10);
  makeFallingCircle(hashWorld, { x: center.x + 15, y: center.y }, 10);
  if (index === 49 && candidatePairs(hashWorld).length !== 50) {
    throw new Error("candidate pair count differs from 50 at 100 clustered bodies");
  }
}
if (candidatePairs(hashWorld).length !== 100) {
  throw new Error("candidate pair count differs from 100 at 200 clustered bodies");
}
const solverWorld = createWorld(SEED, 960, 540);
solverWorld.bodies.length = 0;
const solverSquareA = makePolygon(solverWorld, { x: 400, y: 200 }, squareVertices);
const solverSquareB = makePolygon(solverWorld, { x: 412, y: 208 }, squareVertices);
solverSquareB.velocity.x = -60;
solverWorld.contacts = findContacts(solverWorld);
resolveContacts(solverWorld);
if (!(solverSquareA.angularVelocity < -1e-9)) {
  throw new Error("off center impulse leaves the first square angular velocity at zero or above");
}
if (!(solverSquareB.angularVelocity > 1e-9)) {
  throw new Error("off center impulse leaves the second square angular velocity at zero or below");
}
const defaultPairWorld = createWorld(SEED, 960, 540);
defaultPairWorld.bodies.length = 0;
const movingCircle = makeFallingCircle(defaultPairWorld, { x: 400, y: 200 }, 15);
movingCircle.velocity = { x: 100, y: 0 };
const targetCircle = makeFallingCircle(defaultPairWorld, { x: 425, y: 200 }, 15);
defaultPairWorld.contacts = findContacts(defaultPairWorld);
resolveContacts(defaultPairWorld);
if (!(targetCircle.velocity.x - movingCircle.velocity.x < 40)) {
  throw new Error("default material pair separation speed is 40 or above");
}
const rubberPairWorld = createWorld(SEED, 960, 540);
rubberPairWorld.bodies.length = 0;
const rubberMovingCircle = makeFallingCircle(rubberPairWorld, { x: 400, y: 200 }, 15, 1, "rubber");
rubberMovingCircle.velocity = { x: 100, y: 0 };
const rubberTargetCircle = makeFallingCircle(rubberPairWorld, { x: 425, y: 200 }, 15, 1, "rubber");
rubberPairWorld.contacts = findContacts(rubberPairWorld);
resolveContacts(rubberPairWorld);
if (!(rubberTargetCircle.velocity.x - rubberMovingCircle.velocity.x > 40)) {
  throw new Error("rubber material pair separation speed is 40 or below");
}

const stackWorld = createWorld(SEED, 960, 540);
stackWorld.bodies.length = 0;
const stackVertices = [
  { x: -20, y: -20 },
  { x: 20, y: -20 },
  { x: 20, y: 20 },
  { x: -20, y: 20 },
];
const stackSquares = [
  makePolygon(stackWorld, { x: 480, y: 520 }, stackVertices),
  makePolygon(stackWorld, { x: 480, y: 482 }, stackVertices),
  makePolygon(stackWorld, { x: 480, y: 444 }, stackVertices),
];
const stackStarts = stackSquares.map((square) => ({ x: square.position.x, y: square.position.y }));
for (let tick = 0; tick < 600; tick += 1) stepWorld(stackWorld);
for (let index = 0; index < stackSquares.length; index += 1) {
  const square = stackSquares[index];
  const start = stackStarts[index];
  if (Math.abs(square.position.x - start.x) > 5 || Math.abs(square.position.y - start.y) > 5) {
    throw new Error(`stack square ${index} moves more than 5 units from its start`);
  }
  if (Math.abs(square.angle) >= 0.2) throw new Error(`stack square ${index} angle reaches 0.2`);
  if (!square.sleeping) throw new Error(`stack square ${index} does not sleep`);
}
const wakeCircle = makeFallingCircle(stackWorld, { x: 480, y: 380 }, 15);
wakeCircle.velocity.y = 300;
for (let tick = 0; tick < 30; tick += 1) stepWorld(stackWorld);
if (stackSquares[2].sleeping) throw new Error("fast circle contact leaves the top stack square sleeping");

const heldWorld = createWorld(SEED, 960, 540);
heldWorld.bodies.length = 0;
const heldTarget = makeFallingCircle(heldWorld, { x: 520, y: 520 }, 20);
const heldBody = makeFallingCircle(heldWorld, { x: 440, y: 520 }, 20);
heldWorld.grab = { target: heldBody, point: { x: heldBody.position.x, y: heldBody.position.y } };
let maxDepth = 0;
for (let tick = 0; tick < 180; tick += 1) {
  heldBody.velocity = { x: 150, y: heldBody.velocity.y };
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    stepRigidBodies(heldWorld, FIXED_DT / SUBSTEPS);
    heldWorld.contacts = findContacts(heldWorld);
    resolveContacts(heldWorld);
    const heldContact = heldWorld.contacts.find(
      (contact) =>
        (contact.a === heldBody && contact.b === heldTarget) ||
        (contact.a === heldTarget && contact.b === heldBody),
    );
    const depth = heldContact ? heldContact.depth : 0;
    if (depth > maxDepth) maxDepth = depth;
  }
}
if (!(maxDepth <= 2)) throw new Error("held body overlap depth passes 2 units");
if (heldBody.sleeping) throw new Error("held body sleeps");


for (let index = 0; index < first.particles.length; index += 1) {
  const particle = first.particles[index];
  if (!particle.pinned) continue;
  if (particle.position.x !== tickZero[index].x || particle.position.y !== tickZero[index].y) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const length = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} differs from rest length ${constraint.rest} by more than 2 pixels`);
  }
}
if (first.constraints.length !== 225) {
  throw new Error(`opening scene holds ${first.constraints.length} constraints after 600 ticks, expected 225`);
}
const softCount = first.particles.filter((particle) => particle.kind === "soft").length;
if (softCount !== 8) throw new Error(`opening state holds ${softCount} soft particles, expected 8`);
const ropeCount = first.particles.filter((particle) => particle.kind === "rope").length;
if (ropeCount !== 10) throw new Error(`opening state holds ${ropeCount} rope particles, expected 10`);
const windWorld = createWorld(SEED, 960, 540);
const windTickZero = windWorld.particles.map((particle) => ({ ...particle.position }));
windWorld.settings.gravityY = 0;
windWorld.settings.kinds = {};
stepWorld(windWorld);
for (let index = 0; index < windWorld.particles.length; index += 1) {
  const particle = windWorld.particles[index];
  if (particle.pinned) continue;
  if (!(particle.position.x > windTickZero[index].x)) {
    throw new Error(`unpinned particle ${index} did not move in the wind direction`);
  }
}
{ // Sustained sway in the breeze moves the cloth corner, rope end and soft loop after settling, and bends the rope.
  const swayWorld = createWorld(SEED, 960, 540);
  const clothParticles = swayWorld.particles.filter((particle) => particle.kind === "cloth");
  const ropeParticlesInSway = swayWorld.particles.filter((particle) => particle.kind === "rope");
  const softParticlesInSway = swayWorld.particles.filter((particle) => particle.kind === "soft");
  const clothCorner = clothParticles[59];
  const ropeStart = ropeParticlesInSway[0];
  const ropeEnd = ropeParticlesInSway[9];
  const softPin = softParticlesInSway[0];
  const softBottom = softParticlesInSway[4];
  for (let tick = 0; tick < 2400; tick += 1) stepWorld(swayWorld);
  let clothMinX = Infinity;
  let clothMaxX = -Infinity;
  let ropeMinX = Infinity;
  let ropeMaxX = -Infinity;
  let softMinX = Infinity;
  let softMaxX = -Infinity;
  let maxRopeBend = 0;
  let maxLoopBow = 0;
  const softSides = [softParticlesInSway[1], softParticlesInSway[2], softParticlesInSway[3], softParticlesInSway[5], softParticlesInSway[6], softParticlesInSway[7]];
  for (let tick = 0; tick < 2400; tick += 1) {
    stepWorld(swayWorld);
    clothMinX = Math.min(clothMinX, clothCorner.position.x);
    clothMaxX = Math.max(clothMaxX, clothCorner.position.x);
    ropeMinX = Math.min(ropeMinX, ropeEnd.position.x);
    ropeMaxX = Math.max(ropeMaxX, ropeEnd.position.x);
    softMinX = Math.min(softMinX, softBottom.position.x);
    softMaxX = Math.max(softMaxX, softBottom.position.x);
    const loopDx = softBottom.position.x - softPin.position.x;
    const loopDy = softBottom.position.y - softPin.position.y;
    const loopLength = Math.sqrt(loopDx * loopDx + loopDy * loopDy);
    if (loopLength > 0) {
      for (const particle of softSides) {
        const bow = Math.abs(
          (particle.position.x - softPin.position.x) * loopDy -
            (particle.position.y - softPin.position.y) * loopDx,
        ) / loopLength;
        maxLoopBow = Math.max(maxLoopBow, bow);
      }
    }
    const ropeDx = ropeEnd.position.x - ropeStart.position.x;
    const ropeDy = ropeEnd.position.y - ropeStart.position.y;
    const ropeLength = Math.sqrt(ropeDx * ropeDx + ropeDy * ropeDy);
    if (ropeLength > 0) {
      for (const particle of ropeParticlesInSway) {
        const bend = Math.abs(
          (particle.position.x - ropeStart.position.x) * ropeDy -
            (particle.position.y - ropeStart.position.y) * ropeDx,
        ) / ropeLength;
        maxRopeBend = Math.max(maxRopeBend, bend);
      }
    }
  }
  const clothRange = clothMaxX - clothMinX;
  const ropeRange = ropeMaxX - ropeMinX;
  const softRange = softMaxX - softMinX;
  if (
    !(clothRange >= 30) ||
    !(ropeRange >= 50) ||
    !(softRange >= 15) ||
    !(maxRopeBend >= 6) ||
    !(maxLoopBow >= 2)
  ) {
    throw new Error(
      `settled sway ranges too small at ticks 2400 to 4800: cloth corner ${clothRange.toFixed(2)} px, ` +
        `rope end ${ropeRange.toFixed(2)} px, soft bottom ${softRange.toFixed(2)} px, ` +
        `rope bend ${maxRopeBend.toFixed(2)} px, loop bow ${maxLoopBow.toFixed(2)} px`,
    );
  }
}
const clothMakerWorld = createWorld(SEED, 960, 540);
const ropeParticles = makeRope(clothMakerWorld, { x: 100, y: 100 }, 4, 20, false, true);
if (ropeParticles.length !== 4 || ropeParticles[0].pinned || !ropeParticles[3].pinned) {
  throw new Error("rope maker pinning does not match pinStart and pinEnd");
}
const softParticles = makeSoftBody(clothMakerWorld, { x: 300, y: 300 }, 28, 8);
const softSet = new Set(softParticles);
const softConstraintCount = clothMakerWorld.constraints.filter(
  (constraint) => softSet.has(constraint.a) && softSet.has(constraint.b),
).length;
if (
  softParticles.length !== 8 ||
  !softParticles[0].pinned ||
  softParticles.slice(1).some((particle) => particle.pinned) ||
  softConstraintCount !== 8
) {
  throw new Error("soft body maker does not build a pinned top loop with 8 ring constraints");
}
{ // Tearing removes stretched constraints and leaves both particles in the world.
  const tearWorld = createWorld(SEED, 960, 540);
  const tearRope = makeRope(tearWorld, { x: 100, y: 100 }, 4, 20, true, false);
  tearRope[1].position.x += 100;
  stepWorld(tearWorld);
  const tearSet = new Set(tearRope);
  const survivors = tearWorld.constraints.filter(
    (constraint) => tearSet.has(constraint.a) && tearSet.has(constraint.b),
  );
  if (
    survivors.length !== 1 ||
    survivors[0].a !== tearRope[2] ||
    survivors[0].b !== tearRope[3] ||
    tearRope.some((particle) => !tearWorld.particles.includes(particle))
  ) {
    throw new Error("tearing does not remove the stretched rope constraints and keep the vertex particles");
  }
}
{ // Runtime pinning holds a particle in place and unpinning releases it to gravity.
  const pinWorld = createWorld(SEED, 960, 540);
  const pinRope = makeRope(pinWorld, { x: 100, y: 100 }, 4, 20, false, false);
  const pinnedParticle = pinRope[2];
  const recorded = { ...pinnedParticle.position };
  pinParticle(pinWorld, pinnedParticle);
  if (!pinnedParticle.pinned) throw new Error("pinParticle does not set the pinned flag");
  for (let tick = 0; tick < 5; tick += 1) stepWorld(pinWorld);
  if (pinnedParticle.position.x !== recorded.x || pinnedParticle.position.y !== recorded.y) {
    throw new Error("runtime pinned particle moved from its recorded position");
  }
  unpinParticle(pinWorld, pinnedParticle);
  if (pinnedParticle.pinned) throw new Error("unpinParticle does not clear the pinned flag");
  stepWorld(pinWorld);
  if (!(pinnedParticle.position.y > recorded.y)) {
    throw new Error("unpinned particle did not fall under gravity");
  }
}
const overridden = createWorld(SEED, 960, 540);
const overriddenTickZero = overridden.particles.map((particle) => ({ ...particle.position }));
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.wind = { x: 0, y: 0 };
stepWorld(overridden);
if (overridden.settings.gravityY !== 300) throw new Error("world gravityY changed by the cloth override");
for (let index = 0; index < overridden.particles.length; index += 1) {
  const particle = overridden.particles[index];
  if (particle.kind !== "cloth") continue;
  if (particle.position.x !== overriddenTickZero[index].x || particle.position.y !== overriddenTickZero[index].y) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
  }
}
if (bodyOutline(first.bodies[0]) !== null) throw new Error("circle outline is not null");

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
const eventsBeforeThrowingRecord = pinned.recordedEvents.length;
let unknownRecordThrew = false;
try {
  recordEvent(pinned, { type: "unknown" });
} catch (error) {
  unknownRecordThrew = error.message.startsWith("unknown event type");
}
if (!unknownRecordThrew) throw new Error("recording an unknown event type did not throw");
if (pinned.recordedEvents.length !== eventsBeforeThrowingRecord) throw new Error("a throwing unknown event was recorded");
let grabFreeMoveThrew = false;
try {
  recordEvent(pinned, { type: "move", point: { x: 0, y: 0 } });
} catch (error) {
  grabFreeMoveThrew = error.message === "move event with no grab";
}
if (!grabFreeMoveThrew) throw new Error("recording a move with no grab did not throw");
if (pinned.recordedEvents.length !== eventsBeforeThrowingRecord) throw new Error("a throwing move event was recorded");

const lookupWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 110, y: 100 }, pinned: false },
    { id: 3, position: { x: 0, y: 0 }, pinned: false },
  ],
  bodies: [
    { id: 4, kind: "circle", position: { x: 105, y: 100 }, radius: 30, material: "default" },
    { id: 5, kind: "circle", position: { x: 300, y: 300 }, radius: 20, material: "default" },
  ],
};
if (nearestGrabbable(lookupWorld, { x: 110, y: 100 })?.id !== 2) throw new Error("nearestGrabbable did not prefer a free particle inside its radius");
if (nearestGrabbable(lookupWorld, { x: 80, y: 100 })?.id !== 4) throw new Error("nearestGrabbable did not skip the pinned particle for the containing body");
if (nearestGrabbable(lookupWorld, { x: 310, y: 300 })?.id !== 5) throw new Error("nearestGrabbable did not find a body inside its outline");
if (nearestGrabbable(lookupWorld, { x: 500, y: 500 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");

const square = { kind: "polygon", points: [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }] };
if (!outlineContains(square, { x: 20, y: 20 })) throw new Error("outlineContains missed a point inside a polygon outline");
if (outlineContains(square, { x: 50, y: 20 })) throw new Error("outlineContains accepted a point outside a polygon outline");
const circleOutline = { kind: "circle", center: { x: 10, y: 10 }, radius: 5 };
if (!outlineContains(circleOutline, { x: 13, y: 10 }) || outlineContains(circleOutline, { x: 20, y: 10 })) throw new Error("outlineContains is wrong for a circle outline");

const dragged = createWorld(SEED, 960, 540);
const draggedBody = dragged.bodies[0];
const startX = draggedBody.position.x;
draggedBody.sleeping = true;
const grabPoint = { x: startX + 200, y: draggedBody.position.y };
recordEvent(dragged, { type: "grab", targetId: draggedBody.id, point: grabPoint });
if (dragged.grab?.target !== draggedBody) throw new Error("grab event did not set the grabbed body");
stepWorld(dragged);
if (draggedBody.sleeping) throw new Error("grab event left its body sleeping after one tick");
if (!(draggedBody.position.x > startX)) throw new Error("grabbed body did not move toward the grab point after one tick");
if (draggedBody.position.x === grabPoint.x) throw new Error("grabbed body was placed on the grab point");
const movePoint = { x: startX + 100, y: draggedBody.position.y + 50 };
recordEvent(dragged, { type: "move", point: movePoint });
if (dragged.grab.point.x !== movePoint.x || dragged.grab.point.y !== movePoint.y) throw new Error("move event did not update the grab point");
recordEvent(dragged, { type: "release" });
if (dragged.grab !== null) throw new Error("release event did not clear the grab");

const addedBodyWorld = createWorld(SEED, 960, 540);
const bodyCountBeforeAdd = addedBodyWorld.bodies.length;
recordEvent(addedBodyWorld, { type: "addBody", point: { x: 500, y: 200 } });
const addedBody = addedBodyWorld.bodies[addedBodyWorld.bodies.length - 1];
if (addedBodyWorld.bodies.length !== bodyCountBeforeAdd + 1) throw new Error("addBody did not grow the body count by one");
if (addedBody.position.x !== 500 || addedBody.position.y !== 200 || addedBody.radius !== ADD_BODY_RADIUS) {
  throw new Error("addBody placed its body at the wrong point or radius");
}
if (!addedBodyWorld.recordedEvents.some((event) => event.type === "addBody")) throw new Error("addBody was not recorded");

const addedClothWorld = createWorld(SEED, 960, 540);
const particleCountBeforeCloth = addedClothWorld.particles.length;
const constraintCountBeforeCloth = addedClothWorld.constraints.length;
recordEvent(addedClothWorld, { type: "addCloth", point: { x: 600, y: 100 } });
if (addedClothWorld.particles.length !== particleCountBeforeCloth + ADD_CLOTH_COLUMNS * ADD_CLOTH_ROWS) {
  throw new Error("addCloth did not grow the particle count by 24");
}
if (addedClothWorld.constraints.length !== constraintCountBeforeCloth + 38) {
  throw new Error("addCloth did not grow the constraint count by 38");
}
const patchParticles = addedClothWorld.particles.slice(particleCountBeforeCloth);
if (!patchParticles.slice(0, ADD_CLOTH_COLUMNS).every((particle) => particle.pinned)) {
  throw new Error("addCloth left its top row unpinned");
}

const eraseBodyWorld = createWorld(SEED, 960, 540);
const erasedBody = eraseBodyWorld.bodies[0];
for (const candidate of eraseBodyWorld.bodies) candidate.sleeping = true;
recordEvent(eraseBodyWorld, { type: "grab", targetId: erasedBody.id, point: { ...erasedBody.position } });
recordEvent(eraseBodyWorld, { type: "erase", targetId: erasedBody.id });
if (eraseBodyWorld.bodies.includes(erasedBody)) throw new Error("erase did not remove the named body");
if (!eraseBodyWorld.bodies.every((candidate) => !candidate.sleeping)) throw new Error("erase left a sleeping body asleep");
if (eraseBodyWorld.grab !== null) throw new Error("erase did not clear a grab on the erased body");

const eraseParticleWorld = createWorld(SEED, 960, 540);
const constrained = eraseParticleWorld.constraints[0].a;
const constraintTotalBeforeErase = eraseParticleWorld.constraints.length;
const touchingBeforeErase = eraseParticleWorld.constraints.filter(
  (constraint) => constraint.a === constrained || constraint.b === constrained,
).length;
recordEvent(eraseParticleWorld, { type: "erase", targetId: constrained.id });
if (eraseParticleWorld.particles.includes(constrained)) throw new Error("erase did not remove the named particle");
if (eraseParticleWorld.constraints.some((constraint) => constraint.a === constrained || constraint.b === constrained)) {
  throw new Error("erase left a constraint touching the erased particle");
}
if (eraseParticleWorld.constraints.length !== constraintTotalBeforeErase - touchingBeforeErase) {
  throw new Error("erase dropped the wrong constraints");
}

if (nearestErasable(lookupWorld, { x: 100, y: 100 })?.id !== 1) throw new Error("nearestErasable did not find a pinned particle inside its radius");
if (nearestErasable(lookupWorld, { x: 500, y: 500 }) !== null) throw new Error("nearestErasable did not return null on empty space");

const panCameraAtOne = createCamera();
const panOrigin = screenToWorld(panCameraAtOne, { x: 0, y: 0 });
panCamera(panCameraAtOne, 48, 0);
const panMoved = screenToWorld(panCameraAtOne, { x: 0, y: 0 });
if (panMoved.x !== panOrigin.x + 48 || panMoved.y !== panOrigin.y) {
  throw new Error("panCamera moved the view by the wrong step at zoom 1");
}
const panCameraAtTwo = createCamera();
panCameraAtTwo.zoom = 2;
panCamera(panCameraAtTwo, 48, 0);
if (screenToWorld(panCameraAtTwo, { x: 0, y: 0 }).x !== 24) {
  throw new Error("panCamera did not divide its step by the zoom");
}

const zoomTestCamera = createCamera();
zoomTestCamera.x = 10;
zoomTestCamera.y = 20;
const centreBeforeZoom = screenToWorld(zoomTestCamera, { x: 240, y: 180 });
zoomCamera(zoomTestCamera, ZOOM_FACTOR, 480, 360);
const centreAfterZoom = screenToWorld(zoomTestCamera, { x: 240, y: 180 });
if (centreAfterZoom.x !== centreBeforeZoom.x || centreAfterZoom.y !== centreBeforeZoom.y) {
  throw new Error("zoomCamera moved the world point at the view centre");
}
for (let step = 0; step < 20; step += 1) zoomCamera(zoomTestCamera, ZOOM_FACTOR, 480, 360);
if (zoomTestCamera.zoom !== ZOOM_MAX) throw new Error("zoomCamera did not clamp at ZOOM_MAX");

const clampTestCamera = createCamera();
clampCamera(clampTestCamera, 480, 360, 400, 300);
panCamera(clampTestCamera, 1000, 1000);
clampCamera(clampTestCamera, 480, 360, 300, 200);
if (clampTestCamera.x !== 0 || clampTestCamera.y !== 0) throw new Error("clampCamera did not pin a camera past the world edge inside");

const clampWorld = createWorld(SEED, 200, 150);
const outsideBody = clampWorld.bodies[0];
outsideBody.position = { x: 500, y: 400 };
clampBodiesInside(clampWorld);
if (
  outsideBody.position.x !== 200 - outsideBody.radius ||
  outsideBody.position.y !== 150 - outsideBody.radius ||
  outsideBody.position.x < outsideBody.radius ||
  outsideBody.position.y < outsideBody.radius
) {
  throw new Error("clampBodiesInside did not land a body outside a shrunken world inside it");
}

const trailWorld = createWorld(SEED, 960, 540);
const trailBody = trailWorld.bodies[0];
for (let tick = 0; tick < 3; tick += 1) stepWorld(trailWorld);
const trailAfterThree = trailWorld.trails.get(trailBody.id);
if (!trailAfterThree || trailAfterThree.length !== 3) throw new Error("trail did not hold three points after three ticks");
const trailLast = trailAfterThree[trailAfterThree.length - 1];
if (trailLast.x !== trailBody.position.x || trailLast.y !== trailBody.position.y) {
  throw new Error("trail did not end at the body position");
}
for (let tick = 3; tick < TRAIL_LENGTH + 5; tick += 1) stepWorld(trailWorld);
if (trailWorld.trails.get(trailBody.id).length !== TRAIL_LENGTH) throw new Error("trail did not stay at TRAIL_LENGTH points");
clearTrails(trailWorld);
if (trailWorld.trails.size !== 0) throw new Error("clearTrails did not empty the trail map");
stepWorld(trailWorld);
if (!trailWorld.trails.size || [...trailWorld.trails.values()].some((trail) => trail.length !== 1)) {
  throw new Error("one tick after clearTrails did not repopulate only current trail entries");
}
const openingViewWorld = createWorld(SEED, 960, worldHeightForView(540));
if (worldHeightForView(540) !== 492) throw new Error("worldHeightForView(540) is not 492");
if (worldHeightForView(10) !== 1) throw new Error("worldHeightForView(10) is not 1");
if (VIEW_FLOOR_MARGIN !== 48) throw new Error("VIEW_FLOOR_MARGIN is not 48");
for (let tick = 0; tick < 600; tick += 1) stepWorld(openingViewWorld);
if (openingViewWorld.bodies.some((candidate) => candidate.position.y + candidate.radius > openingViewWorld.height)) {
  throw new Error("a settled body bottom lies below the opening view world height");
}
recordEvent(trailWorld, { type: "erase", targetId: trailBody.id });
if (trailWorld.trails.has(trailBody.id)) throw new Error("erase did not remove the trail entry");

let keyboardWorld = createWorld(SEED, 960, 540);
const keyboardTools = createKeyboardTools(() => keyboardWorld);
const keyEvent = (code, extra = {}) => ({ code, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...extra });
if (keyboardTools.getCursor() !== null) throw new Error("keyboard cursor started present");
if (!keyboardTools.handleKeyDown(keyEvent("ArrowRight"))) throw new Error("ArrowRight was not handled");
const cursorAfterArrow = keyboardTools.getCursor();
if (cursorAfterArrow.x !== 480 + CURSOR_STEP || cursorAfterArrow.y !== 270) {
  throw new Error("ArrowRight did not move the cursor from the centre by CURSOR_STEP");
}
const bodiesBeforeKeyAdd = keyboardWorld.bodies.length;
if (!keyboardTools.handleKeyDown(keyEvent("KeyB"))) throw new Error("KeyB was not handled");
if (keyboardWorld.bodies.length !== bodiesBeforeKeyAdd + 1) throw new Error("KeyB did not add a body at the cursor");
const keyAddedBody = keyboardWorld.bodies[keyboardWorld.bodies.length - 1];
if (keyAddedBody.position.x !== cursorAfterArrow.x || keyAddedBody.position.y !== cursorAfterArrow.y) {
  throw new Error("KeyB body was not placed at the cursor");
}
if (!keyboardTools.handleKeyDown(keyEvent("KeyB", { repeat: true }))) throw new Error("repeated KeyB was not handled");
if (keyboardWorld.bodies.length !== bodiesBeforeKeyAdd + 1) throw new Error("repeated KeyB added a body");
if (!keyboardTools.handleKeyDown(keyEvent("KeyG"))) throw new Error("KeyG was not handled");
if (!keyboardWorld.grab || keyboardWorld.grab.target !== keyAddedBody) throw new Error("KeyG did not grab the body at the cursor");
keyboardTools.handleKeyDown(keyEvent("ArrowRight"));
const cursorAfterGrabArrow = keyboardTools.getCursor();
if (keyboardWorld.grab.point.x !== cursorAfterGrabArrow.x || keyboardWorld.grab.point.y !== cursorAfterGrabArrow.y) {
  throw new Error("an arrow during a keyboard grab did not move the grab point to the cursor");
}
keyboardTools.handleKeyDown(keyEvent("KeyG", { repeat: true }));
if (keyboardWorld.recordedEvents.filter((event) => event.type === "grab").length !== 1) {
  throw new Error("repeated KeyG recorded a second grab");
}
if (!keyboardTools.handleKeyUp(keyEvent("KeyG"))) throw new Error("KeyG keyup was not handled");
if (keyboardWorld.grab !== null) throw new Error("KeyG keyup did not release the keyboard grab");
keyboardTools.handleKeyDown(keyEvent("ArrowLeft"));
keyboardTools.handleKeyDown(keyEvent("KeyG"));
if (!keyboardWorld.grab) throw new Error("second KeyG did not grab for the world swap case");
const releasesBeforeModifierKeyUp = keyboardWorld.recordedEvents.filter((event) => event.type === "release").length;
if (!keyboardTools.handleKeyUp(keyEvent("KeyG", { ctrlKey: true }))) throw new Error("a modifier-held KeyG keyup was not handled");
if (keyboardWorld.grab !== null) throw new Error("a modifier-held KeyG keyup did not release the keyboard grab");
if (keyboardWorld.recordedEvents.filter((event) => event.type === "release").length !== releasesBeforeModifierKeyUp + 1) {
  throw new Error("a modifier-held KeyG keyup did not record exactly one release");
}
keyboardTools.handleKeyDown(keyEvent("KeyG"));
if (!keyboardWorld.grab) throw new Error("third KeyG did not grab for the world swap case");
const replacementWorld = createWorld(SEED, 960, 540);
const replacementEventsBefore = replacementWorld.recordedEvents.length;
keyboardWorld = replacementWorld;
keyboardTools.handleKeyDown(keyEvent("ArrowRight"));
if (replacementWorld.recordedEvents.length !== replacementEventsBefore) {
  throw new Error("a held keyboard grab recorded a move on the replacement world");
}
keyboardTools.handleKeyUp(keyEvent("KeyG"));
if (replacementWorld.recordedEvents.length !== replacementEventsBefore) {
  throw new Error("a held keyboard grab recorded a release on the replacement world");
}
const eventsBeforeIgnoredKeys = keyboardWorld.recordedEvents.length;
if (keyboardTools.handleKeyDown(keyEvent("KeyB", { ctrlKey: true }))) throw new Error("ctrl KeyB was handled");
if (keyboardWorld.recordedEvents.length !== eventsBeforeIgnoredKeys) throw new Error("ctrl KeyB recorded an event");
if (keyboardTools.handleKeyDown(keyEvent("KeyZ"))) throw new Error("KeyZ was handled");
if (keyboardWorld.recordedEvents.length !== eventsBeforeIgnoredKeys) throw new Error("KeyZ recorded an event");

const pointerHandlers = {};
const fakeCanvas = {
  addEventListener(type, handler) { pointerHandlers[type] = handler; },
  getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540 }; },
  setPointerCapture() {},
};
const pointerWorld = createWorld(SEED, 960, 540);
const pointerBody = pointerWorld.bodies[0];
pointerBody.position = { x: 480, y: 270 };
const pointerTools = createPointerTools(fakeCanvas, () => pointerWorld, (point) => point);
pointerTools.setTool("drag");
const pointerEvent = (extra = {}) => ({ pointerId: 1, isPrimary: true, button: 0, clientX: 480, clientY: 270, ...extra });
pointerHandlers.pointerdown(pointerEvent({ button: 2 }));
if (pointerWorld.recordedEvents.length !== 0 || pointerWorld.grab !== null) throw new Error("a right-button press recorded a grab");
pointerHandlers.pointerdown(pointerEvent());
if (pointerWorld.grab?.target !== pointerBody) throw new Error("a primary press did not grab the body under the pointer");
const eventsAfterPointerGrab = pointerWorld.recordedEvents.length;
pointerHandlers.pointerdown(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 500, clientY: 300 }));
pointerHandlers.pointermove(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 520, clientY: 310 }));
pointerHandlers.pointerup(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 520, clientY: 310 }));
if (pointerWorld.recordedEvents.length !== eventsAfterPointerGrab) throw new Error("a second pointer recorded an event during a drag");
if (pointerWorld.grab?.target !== pointerBody) throw new Error("a second pointer changed the grabbed target");
pointerHandlers.pointermove(pointerEvent({ clientX: 500, clientY: 300 }));
if (pointerWorld.grab.point.x !== 500 || pointerWorld.grab.point.y !== 300) throw new Error("the owning pointer move did not update the grab point");
pointerHandlers.pointerup(pointerEvent({ clientX: 500, clientY: 300 }));
if (pointerWorld.grab !== null) throw new Error("the owning pointer up did not clear the grab");
if (pointerWorld.recordedEvents.filter((event) => event.type === "release").length !== 1) throw new Error("the owning pointer up did not record exactly one release");

pointerHandlers.pointerdown(pointerEvent());
if (pointerWorld.grab?.target !== pointerBody) throw new Error("the interleave pointer press did not grab the body");
const interleaveKeys = createKeyboardTools(() => pointerWorld);
const eventsBeforeInterleaveKeyGrab = pointerWorld.recordedEvents.length;
if (!interleaveKeys.handleKeyDown(keyEvent("KeyG"))) throw new Error("KeyG during a pointer drag was not handled");
if (pointerWorld.recordedEvents.length !== eventsBeforeInterleaveKeyGrab) throw new Error("KeyG recorded a second grab during a pointer drag");
if (pointerWorld.grab?.target !== pointerBody) throw new Error("KeyG during a pointer drag changed the grabbed target");
if (!interleaveKeys.handleKeyDown(keyEvent("KeyE"))) throw new Error("KeyE during a pointer drag was not handled");
if (pointerWorld.grab !== null) throw new Error("KeyE did not clear the grab on the erased body");
const eventsBeforeMoveAfterErase = pointerWorld.recordedEvents.length;
pointerHandlers.pointermove(pointerEvent({ clientX: 520, clientY: 300 }));
if (pointerWorld.recordedEvents.length !== eventsBeforeMoveAfterErase) throw new Error("the owning pointer recorded a move after its grab was erased");

const recordedTransforms = [];
const recordedClears = [];
const recordedStrokes = [];
const fakeContext = {
  canvas: { width: 1600, height: 1200 },
  strokeStyle: "",
  setTransform(...args) { recordedTransforms.push(args); },
  clearRect(...args) { recordedClears.push(args); },
  beginPath() {},
  moveTo() {},
  lineTo() {},
  stroke() { recordedStrokes.push(this.strokeStyle); },
  arc() {},
  fill() {},
  closePath() {},
};
const renderCamera = { x: 10, y: 20, zoom: 2 };
drawWorld(fakeContext, createWorld(SEED, 960, 540), 800, 600, renderCamera, 2, false, false, null);
const drawingTransform = recordedTransforms[1];
if (
  drawingTransform[0] !== 4 || drawingTransform[1] !== 0 || drawingTransform[2] !== 0 ||
  drawingTransform[3] !== 4 || drawingTransform[4] !== -40 || drawingTransform[5] !== -80
) {
  throw new Error("drawWorld built the wrong drawing transform");
}
if (recordedClears[0][2] !== 1600 || recordedClears[0][3] !== 1200) {
  throw new Error("drawWorld clear did not cover the backing size");
}

const renderWorld = createWorld(SEED, 960, 540);
for (let tick = 0; tick < 3; tick += 1) stepWorld(renderWorld);
recordedStrokes.length = 0;
drawWorld(fakeContext, renderWorld, 800, 600, renderCamera, 2, true, true, { x: 100, y: 100 });
if (!recordedStrokes.includes(TRAIL_COLOR)) throw new Error("drawWorld with trails on did not stroke trails");
if (!recordedStrokes.includes(SHAPE_COLOR)) throw new Error("drawWorld with shapes on did not stroke body outlines");
recordedStrokes.length = 0;
drawWorld(fakeContext, renderWorld, 800, 600, renderCamera, 2, false, false, null);
if (recordedStrokes.includes(TRAIL_COLOR)) throw new Error("drawWorld with trails off stroked trails");
if (recordedStrokes.includes(SHAPE_COLOR)) throw new Error("drawWorld with shapes off stroked body outlines");

const stylesheet = readFileSync(new URL("./style.css", import.meta.url), "utf8");
if (!stylesheet.includes('[aria-pressed="true"]')) throw new Error("style.css has no aria-pressed pressed rule");
const pageHtml = readFileSync(new URL("./index.html", import.meta.url), "utf8");
if (!pageHtml.includes("Space")) throw new Error("index.html has no Space shortcut text");
const appSource = readFileSync(new URL("./js/app.js", import.meta.url), "utf8");
if (!appSource.includes('"Space"')) throw new Error('js/app.js has no "Space" case');
const background = stylesheet.match(/background:\s*(#[0-9a-fA-F]{6})/)?.[1];
if (!background) throw new Error("page background color not found in style.css");
const colors = [...Object.values(KIND_COLORS), TRAIL_COLOR, SHAPE_COLOR, GRAB_MARK_COLOR, ...Object.values(MATERIALS).map((material) => material.color), background];
if (new Set(colors.map((color) => color.toLowerCase())).size !== colors.length) throw new Error("kind, material and background colors are not pairwise different");
function buildPreset(preset) {
  const built = createWorld(SEED, 960, 540);
  preset.build(built);
  return built;
}

function serializedPositions(world) {
  return JSON.stringify(snapshot(world));
}

if (PRESETS.length !== 6) throw new Error("preset list does not hold six presets");
for (const preset of PRESETS) {
  const builtFirst = buildPreset(preset);
  const builtSecond = buildPreset(preset);
  if (serializedPositions(builtFirst) !== serializedPositions(builtSecond)) {
    throw new Error(`preset ${preset.name} builds differ`);
  }
  if (preset.name === "Stress" && builtFirst.bodies.length !== 2000) {
    throw new Error(`Stress holds ${builtFirst.bodies.length} bodies`);
  }
}

const presetStackWorld = buildPreset(PRESETS.find((preset) => preset.name === "Stack Corner"));
for (let tick = 0; tick < 600; tick += 1) stepWorld(presetStackWorld);
const stackDistinct = new Set(presetStackWorld.bodies.map((body) => `${Math.round(body.position.x)},${Math.round(body.position.y)}`)).size;
const stackYs = presetStackWorld.bodies.map((body) => body.position.y);
const stackRange = Math.max(...stackYs) - Math.min(...stackYs);
if (presetStackWorld.bodies.length !== 30) throw new Error(`Stack Corner holds ${presetStackWorld.bodies.length} bodies`);
if (stackDistinct < 28) throw new Error(`Stack Corner holds ${stackDistinct} distinct settled positions`);
if (stackRange <= 60) throw new Error(`Stack Corner settled y range is ${stackRange}`);

const stressWorld = buildPreset(PRESETS.find((preset) => preset.name === "Stress"));
for (let tick = 0; tick < 600; tick += 1) stepWorld(stressWorld);
const stressDistinct = new Set(stressWorld.bodies.map((body) => `${Math.round(body.position.x)},${Math.round(body.position.y)}`)).size;
const stressYs = stressWorld.bodies.map((body) => body.position.y);
const stressRange = Math.max(...stressYs) - Math.min(...stressYs);
if (stressRange <= stressWorld.height * 0.55) throw new Error(`Stress settled y range is ${stressRange}`);
if (stressDistinct <= 1800) throw new Error(`Stress holds ${stressDistinct} distinct settled positions`);

const resetPreset = PRESETS.find((preset) => preset.name === "Ball Rain");
const resetWorld = buildPreset(resetPreset);
const resetTickZero = serializedPositions(resetWorld);
for (let tick = 0; tick < 600; tick += 1) stepWorld(resetWorld);
const rebuilt = buildPreset(resetPreset);
if (rebuilt.tick !== 0) throw new Error("rebuilt preset tick is not zero");
if (serializedPositions(rebuilt) !== resetTickZero) {
  throw new Error("reset does not reproduce the selected preset tick zero positions");
}

function expectThrow(fn, label) {
  let threw = false;
  try { fn(); } catch { threw = true; }
  if (!threw) throw new Error(label);
}

const drapePreset = PRESETS.find((preset) => preset.name === "Cloth Drape");
const drapeWorld = buildPreset(drapePreset);
for (let tick = 0; tick < 120; tick += 1) stepWorld(drapeWorld);
const serialized = serializeWorld(drapeWorld);
const loadedWorld = deserializeWorld(serialized);
if (JSON.stringify(serializeWorld(loadedWorld)) !== JSON.stringify(serialized)) {
  throw new Error("world round trip re-serialization differs");
}
if (loadedWorld.particles.length === 0 || loadedWorld.constraints.length === 0) {
  throw new Error("loaded world holds no particles or constraints");
}
for (let index = 0; index < loadedWorld.constraints.length; index += 1) {
  if (loadedWorld.constraints[index].a !== loadedWorld.particles[serialized.constraints[index].a]) {
    throw new Error(`loaded constraint ${index} endpoint a differs`);
  }
  if (loadedWorld.constraints[index].b !== loadedWorld.particles[serialized.constraints[index].b]) {
    throw new Error(`loaded constraint ${index} endpoint b differs`);
  }
}
for (let tick = 0; tick < 120; tick += 1) {
  stepWorld(drapeWorld);
  stepWorld(loadedWorld);
}
if (JSON.stringify(serializeWorld(drapeWorld)) !== JSON.stringify(serializeWorld(loadedWorld))) {
  throw new Error("worlds diverge after load");
}
const serializedText = JSON.stringify(serialized);
loadedWorld.particles[0].position.x += 1000;
if (JSON.stringify(serialized) !== serializedText) throw new Error("loaded world shares a particle with serialized data");

const fakeStorage = {
  values: new Map(),
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; },
  setItem(key, value) { this.values.set(key, value); },
  removeItem(key) { this.values.delete(key); },
};
saveScenario(fakeStorage, "round trip", drapeWorld, true);
const slotLoaded = loadScenario(fakeStorage, "round trip");
if (slotLoaded.paused !== true) throw new Error("slot round trip paused differs");
if (JSON.stringify(serializeWorld(slotLoaded.world)) !== JSON.stringify(serializeWorld(drapeWorld))) {
  throw new Error("slot round trip world differs");
}
expectThrow(() => loadScenario(fakeStorage, "absent"), "missing slot did not throw");
expectThrow(() => saveScenario(fakeStorage, "  ", drapeWorld, false), "blank scenario name did not throw");
fakeStorage.setItem("toy-physics-scenario:broken", "{not json");
expectThrow(() => loadScenario(fakeStorage, "broken"), "invalid JSON slot did not throw");

const imported = parseScenario(JSON.stringify({ paused: false, world: serialized }));
if (JSON.stringify(serializeWorld(imported.world)) !== JSON.stringify(serialized)) {
  throw new Error("imported world differs");
}
expectThrow(() => deserializeWorld({ ...serialized, version: SCENARIO_VERSION + 1 }), "bad version did not throw");
const badIndex = {
  ...serialized,
  constraints: serialized.constraints.map((constraint, index) => (index === 0 ? { ...constraint, a: serialized.particles.length } : constraint)),
};
expectThrow(() => deserializeWorld(badIndex), "out of range constraint index did not throw");
const badNumberCases = [
  ["tick Infinity", (clone) => { clone.tick = Infinity; }],
  ["tick 1.5", (clone) => { clone.tick = 1.5; }],
  ["tick -1", (clone) => { clone.tick = -1; }],
  ["width -1", (clone) => { clone.width = -1; }],
  ["width 1.5", (clone) => { clone.width = 1.5; }],
  ["height NaN", (clone) => { clone.height = NaN; }],
  ["settings.constraintIterations -1", (clone) => { clone.settings.constraintIterations = -1; }],
  ["settings.constraintIterations 2.5", (clone) => { clone.settings.constraintIterations = 2.5; }],
  ["particles.position Infinity", (clone) => { clone.particles[0].position.x = Infinity; }],
  ["bodies.velocity NaN", (clone) => { clone.bodies[0].velocity.y = NaN; }],
  ["bodies.radius 0", (clone) => { clone.bodies[0].radius = 0; }],
  ["bodies.radius -2", (clone) => { clone.bodies[0].radius = -2; }],
  ["constraints.rest -1", (clone) => { clone.constraints[0].rest = -1; }],
];
for (const [label, mutate] of badNumberCases) {
  const clone = structuredClone(serialized);
  mutate(clone);
  expectThrow(() => deserializeWorld(clone), `${label} did not throw`);
}
const zeroRest = structuredClone(serialized);
zeroRest.constraints[0].rest = 0;
const zeroRestWorld = deserializeWorld(zeroRest);
if (zeroRestWorld.constraints[0].rest !== 0) throw new Error("zero constraint rest did not load as 0");

const replayWorld = buildPreset(drapePreset);
if (replayWorld.recordedEvents.length !== 0) throw new Error("fresh replay world holds recorded events");
const replayTargetId = replayWorld.particles[Math.floor(replayWorld.particles.length / 2)].id;
for (let tick = 0; tick < 30; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "pin", targetId: replayTargetId });
for (let tick = 0; tick < 50; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "unpin", targetId: replayTargetId });
for (let tick = 0; tick < 80; tick += 1) stepWorld(replayWorld);
if (replayWorld.tick !== 160) throw new Error(`replay world tick is ${replayWorld.tick}`);
if (replayWorld.recordedEvents.length !== 2) throw new Error("replay world holds the wrong recorded event count");
if (replayWorld.recordedEvents[0].tick !== 30) throw new Error("pin event carries the wrong tick");
if (replayWorld.recordedEvents[1].tick !== 80) throw new Error("unpin event carries the wrong tick");
const replayRecord = {
  seed: replayWorld.seed,
  preset: "Cloth Drape",
  events: replayWorld.recordedEvents.map((event) => ({ ...event })),
  tick: replayWorld.tick,
};
const replayed = replayScenario(replayRecord, replayWorld.width, replayWorld.height);
if (JSON.stringify(serializeWorld(replayed)) !== JSON.stringify(serializeWorld(replayWorld))) {
  throw new Error("replayed world differs at the checked tick");
}
if (replayed.recordedEvents.length !== 0) throw new Error("replayed world holds recorded events");
const smallerReplay = replayScenario(replayRecord, 480, 270);
if (smallerReplay.width !== 480) throw new Error("smaller replay width differs from the requested width");
if (JSON.stringify(serializeWorld(smallerReplay)) === JSON.stringify(serializeWorld(replayed))) {
  throw new Error("smaller replay matches the 960 by 540 replay");
}
const ballRainPreset = PRESETS.find((preset) => preset.name === "Ball Rain");
const emptyReplay = replayScenario({ seed: SEED, preset: "Ball Rain", events: [], tick: 0 }, 960, 540);
if (JSON.stringify(serializeWorld(emptyReplay)) !== JSON.stringify(serializeWorld(buildPreset(ballRainPreset)))) {
  throw new Error("empty replay differs from a fresh Ball Rain build");
}
expectThrow(() => replayScenario({ seed: SEED, preset: "Nope", events: [], tick: 0 }, 960, 540), "unknown replay preset did not throw");
expectThrow(
  () => replayScenario({ seed: SEED, preset: "Ball Rain", events: [{ tick: 1, type: "pin", targetId: 0 }], tick: 0 }, 960, 540),
  "out of range replay event tick did not throw",
);
expectThrow(() => recordEvent(replayWorld, { type: "pin", targetId: 999999 }), "unknown recorded target did not throw");
if (replayWorld.recordedEvents.length !== 2) throw new Error("invalid recorded event was recorded");
expectThrow(() => applyEvent(replayWorld, { type: "jump", targetId: 0 }), "unknown event type did not throw");
if (deserializeWorld(serialized).recordedEvents.length !== 0) throw new Error("loaded world holds recorded events");


// Every button, select and input in index.html has text or an aria-label.
for (const match of pageHtml.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
  const openingTag = match[0].slice(0, match[0].indexOf(">") + 1);
  const text = match[1].replace(/<[^>]*>/g, "").trim();
  const labelMatch = openingTag.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!text && !label) {
    throw new Error(`button has no accessible name: ${openingTag}`);
  }
}
for (const match of pageHtml.matchAll(/<select\b[^>]*>/gi)) {
  const labelMatch = match[0].match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!label) {
    throw new Error(`select has no accessible name: ${match[0]}`);
  }
}
for (const match of pageHtml.matchAll(/<input\b[^>]*>/gi)) {
  const labelMatch = match[0].match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!label) {
    throw new Error(`input has no accessible name: ${match[0]}`);
  }
}

// Every panel group section in index.html has an aria-label, a data-group and a visible label.
for (const match of pageHtml.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/gi)) {
  const openingTag = match[0].slice(0, match[0].indexOf(">") + 1);
  if (!/\bclass\s*=\s*(?:"[^"]*\bpanel-group\b[^"]*"|'[^']*\bpanel-group\b[^']*')/i.test(openingTag)) continue;
  const ariaLabelMatch = openingTag.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const ariaLabel = ariaLabelMatch ? (ariaLabelMatch[1] ?? ariaLabelMatch[2] ?? "").trim() : "";
  if (!ariaLabel) {
    throw new Error(`panel group has no aria-label: ${openingTag}`);
  }
  const dataGroupMatch = openingTag.match(/\bdata-group\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const dataGroup = dataGroupMatch ? (dataGroupMatch[1] ?? dataGroupMatch[2] ?? "").trim() : "";
  if (!dataGroup) {
    throw new Error(`panel group has no data-group: ${openingTag}`);
  }
  const labelMatch = match[1].match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const labelText = labelMatch ? labelMatch[1].replace(/<[^>]*>/g, "").trim() : "";
  if (!labelText) {
    throw new Error(`panel group has no visible label: ${openingTag}`);
  }
}

// Every counter id exists in index.html and is read in js/app.js.
const counterIds = ["counter-tick", "counter-step", "counter-fps", "counter-bodies", "counter-particles", "counter-constraints"];
for (const id of counterIds) {
  if (!pageHtml.includes(`id="${id}"`)) {
    throw new Error(`index.html lacks counter id ${id}`);
  }
  if (!appSource.includes(`getElementById("${id}")`)) {
    throw new Error(`js/app.js lacks getElementById("${id}")`);
  }
}

console.log("ok");
