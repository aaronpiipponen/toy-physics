// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT, SUBSTEPS } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygon, stepRigidBodies } from "./js/bodies.js";
import { candidatePairs } from "./js/spatial-hash.js";
import { findContacts } from "./js/narrowphase.js";
import { resolveContacts } from "./js/solver.js";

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
heldWorld.grab = heldBody;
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

console.log("ok");
