// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT, SUBSTEPS } from "./js/world.js";
import { distance } from "./js/vec2.js";
import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygon, stepRigidBodies } from "./js/bodies.js";
import { candidatePairs } from "./js/spatial-hash.js";
import { findContacts } from "./js/narrowphase.js";
import { resolveContacts } from "./js/solver.js";
import { recordEvent, applyEvent } from "./js/events.js";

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
console.log("ok");
