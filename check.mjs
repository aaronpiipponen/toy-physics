// Headless deterministic check for the opening world state, ids, rigid circles and polygons, the floor settle, grab pull, recorded events, spatial hash pairs and SAT contacts.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, bodyBounds, makeFallingCircle, makePolygon } from "./js/bodies.js";
import { candidatePairs } from "./js/hash.js";
import { narrowphaseContacts } from "./js/sat.js";
import { recordEvent, applyEvent } from "./js/events.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

function squarePoints(half) {
  return [
    { x: -half, y: -half },
    { x: half, y: -half },
    { x: half, y: half },
    { x: -half, y: half },
  ];
}

function checkPoints(points, expected, label) {
  if (points.length !== expected.length) throw new Error(`${label} point count is wrong`);
  for (let index = 0; index < expected.length; index += 1) {
    if (Math.abs(points[index].x - expected[index][0]) > 1e-6) {
      throw new Error(`${label} point ${index} x is wrong`);
    }
    if (Math.abs(points[index].y - expected[index][1]) > 1e-6) {
      throw new Error(`${label} point ${index} y is wrong`);
    }
  }
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
for (const body of first.bodies) {
  const mass = body.density * Math.PI * body.radius * body.radius;
  const inertia = 0.5 * mass * body.radius * body.radius;
  if (Math.abs(body.mass - mass) > 1e-9 || Math.abs(body.inertia - inertia) > 1e-9) {
    throw new Error("circle mass and inertia do not follow the disc formulas");
  }
  if (body.angle !== 0 || body.angularVelocity !== 0) {
    throw new Error("circle does not start with a zero angle and angular velocity");
  }
}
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
const outline = bodyOutline(first.bodies[0]);
if (outline.kind !== "circle" || outline.radius !== first.bodies[0].radius) throw new Error("circle outline is wrong");
for (const body of first.bodies) {
  if (Math.abs(body.position.y - (first.height - body.radius)) > 1e-9) {
    throw new Error(`body ${body.id} did not settle one radius above the floor`);
  }
  if (Math.abs(body.velocity.x) > 1e-9 || Math.abs(body.velocity.y) > 1e-9) {
    throw new Error(`body ${body.id} still moves after settling`);
  }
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
let unknownThrew = false;
try {
  applyEvent(pinned, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");

const polygonWorld = createWorld(SEED, 960, 540);
polygonWorld.bodies = [];
const square = makePolygon(polygonWorld, { x: 100, y: 100 }, squarePoints(20), 1);
if (
  square.kind !== "polygon" ||
  square.velocity.x !== 0 ||
  square.velocity.y !== 0 ||
  square.angle !== 0 ||
  square.angularVelocity !== 0
) {
  throw new Error("polygon body does not start with zero velocity, angle and angular velocity");
}
if (Math.abs(square.mass - 1600) > 1e-6 || Math.abs(square.inertia - 1280000 / 3) > 1e-6) {
  throw new Error("polygon mass and inertia do not follow the polygon formulas");
}
let unknownPolygonMaterial = false;
try {
  makePolygon(polygonWorld, { x: 0, y: 0 }, squarePoints(20), 1, "unknown");
} catch (error) {
  unknownPolygonMaterial = error.message.startsWith("unknown material");
}
if (!unknownPolygonMaterial) throw new Error("an unknown polygon material did not throw");
checkPoints(bodyOutline(square).points, [[80, 80], [120, 80], [120, 120], [80, 120]], "polygon outline");
const squareBounds = bodyBounds(square);
if (
  Math.abs(squareBounds.minX - 80) > 1e-6 ||
  Math.abs(squareBounds.minY - 80) > 1e-6 ||
  Math.abs(squareBounds.maxX - 120) > 1e-6 ||
  Math.abs(squareBounds.maxY - 120) > 1e-6
) {
  throw new Error("polygon bounds are wrong");
}
square.angle = Math.PI / 2;
checkPoints(bodyOutline(square).points, [[120, 80], [120, 120], [80, 120], [80, 80]], "rotated outline");
const boundsCircle = makeFallingCircle(polygonWorld, { x: 50, y: 60 }, 7);
const circleBounds = bodyBounds(boundsCircle);
if (
  Math.abs(circleBounds.minX - 43) > 1e-6 ||
  Math.abs(circleBounds.minY - 53) > 1e-6 ||
  Math.abs(circleBounds.maxX - 57) > 1e-6 ||
  Math.abs(circleBounds.maxY - 67) > 1e-6
) {
  throw new Error("circle bounds are wrong");
}

const hashWorld = createWorld(SEED, 600, 300);
hashWorld.bodies = [];
const hashA = makeFallingCircle(hashWorld, { x: 100, y: 100 }, 10);
const hashB = makeFallingCircle(hashWorld, { x: 118, y: 100 }, 10);
const hashPairs = candidatePairs(hashWorld.bodies);
if (hashPairs.length !== 1 || hashPairs[0].a !== hashA || hashPairs[0].b !== hashB) {
  throw new Error("nearby circles are not one candidate pair");
}
const farCircle = makeFallingCircle(hashWorld, { x: 400, y: 100 }, 10);
const farPairs = candidatePairs(hashWorld.bodies);
if (farPairs.length !== 1 || farPairs.some(({ a, b }) => a === farCircle || b === farCircle)) {
  throw new Error("a distant circle entered a candidate pair");
}
const polygonPairWorld = createWorld(SEED, 600, 300);
polygonPairWorld.bodies = [];
const hashSquare = makePolygon(polygonPairWorld, { x: 150, y: 100 }, squarePoints(10), 1);
const hashNeighbor = makeFallingCircle(polygonPairWorld, { x: 165, y: 100 }, 10);
const polygonPairs = candidatePairs(polygonPairWorld.bodies);
if (
  polygonPairs.length !== 1 ||
  polygonPairs[0].a !== hashSquare ||
  polygonPairs[0].b !== hashNeighbor
) {
  throw new Error("a polygon pair did not come from its bounds");
}
const spread = [80, 320].map((count) => {
  const side = 64 * Math.ceil(Math.sqrt(count));
  const spreadWorld = createWorld(SEED, side, side);
  spreadWorld.bodies = [];
  for (let index = 0; index < count; index += 1) {
    const position = {
      x: 32 + spreadWorld.rng.next() * (side - 64),
      y: 32 + spreadWorld.rng.next() * (side - 64),
    };
    makeFallingCircle(spreadWorld, position, 8);
  }
  return { side, pairs: candidatePairs(spreadWorld.bodies).length };
});
if (spread[0].side !== 576 || spread[1].side !== 1152) {
  throw new Error("spread worlds do not have the stated side lengths");
}
const smallPairs = spread[0].pairs;
const largePairs = spread[1].pairs;
if (!(smallPairs > 0 && largePairs > 2 * smallPairs && largePairs < 6 * smallPairs)) {
  throw new Error(`candidate pair counts do not scale: ${smallPairs} at 80, ${largePairs} at 320`);
}

const contactWorld = createWorld(SEED, 600, 300);
contactWorld.bodies = [];
const satSquareA = makePolygon(contactWorld, { x: 100, y: 100 }, squarePoints(10), 1);
const satSquareB = makePolygon(contactWorld, { x: 115, y: 100 }, squarePoints(10), 1);
const squareContacts = narrowphaseContacts([{ a: satSquareA, b: satSquareB }]);
if (squareContacts.length !== 1) throw new Error("overlapping squares did not report one contact");
const squareContact = squareContacts[0];
if (squareContact.a !== satSquareA || squareContact.b !== satSquareB) {
  throw new Error("square contact does not preserve its body references");
}
if (Math.abs(squareContact.normal.x - 1) > 1e-9 || Math.abs(squareContact.normal.y) > 1e-9) {
  throw new Error("square contact normal is wrong");
}
if (Math.abs(squareContact.penetration - 5) > 1e-9) {
  throw new Error("square contact penetration is wrong");
}
if (Math.abs(squareContact.point.x - 107.5) > 1e-9 || Math.abs(squareContact.point.y - 100) > 1e-9) {
  throw new Error("square contact point is wrong");
}
const satCircleBody = makeFallingCircle(contactWorld, { x: 114, y: 100 }, 6);
const squareCircleContacts = narrowphaseContacts([{ a: satSquareA, b: satCircleBody }]);
if (squareCircleContacts.length !== 1) throw new Error("overlapping square and circle did not report one contact");
const squareCircleContact = squareCircleContacts[0];
if (
  Math.abs(squareCircleContact.normal.x - 1) > 1e-9 ||
  Math.abs(squareCircleContact.normal.y) > 1e-9 ||
  Math.abs(squareCircleContact.penetration - 2) > 1e-9 ||
  Math.abs(squareCircleContact.point.x - 109) > 1e-9 ||
  Math.abs(squareCircleContact.point.y - 100) > 1e-9
) {
  throw new Error("square and circle contact is wrong");
}
const satCircleA = makeFallingCircle(contactWorld, { x: 300, y: 100 }, 10);
const satCircleB = makeFallingCircle(contactWorld, { x: 312, y: 100 }, 8);
const circleContacts = narrowphaseContacts([{ a: satCircleA, b: satCircleB }]);
if (circleContacts.length !== 1) throw new Error("overlapping circles did not report one contact");
const circleContact = circleContacts[0];
if (
  Math.abs(circleContact.normal.x - 1) > 1e-9 ||
  Math.abs(circleContact.normal.y) > 1e-9 ||
  Math.abs(circleContact.penetration - 6) > 1e-9 ||
  Math.abs(circleContact.point.x - 307) > 1e-9 ||
  Math.abs(circleContact.point.y - 100) > 1e-9
) {
  throw new Error("circle and circle contact is wrong");
}
const separateA = makePolygon(contactWorld, { x: 500, y: 100 }, squarePoints(10), 1);
const separateB = makeFallingCircle(contactWorld, { x: 560, y: 100 }, 10);
if (narrowphaseContacts([{ a: separateA, b: separateB }]).length !== 0) {
  throw new Error("a separated pair reported a contact");
}
const mixedContacts = narrowphaseContacts([
  { a: separateA, b: separateB },
  { a: satSquareA, b: satSquareB },
  { a: satCircleA, b: satCircleB },
]);
if (
  mixedContacts.length !== 2 ||
  mixedContacts[0].a !== satSquareA ||
  mixedContacts[0].b !== satSquareB ||
  mixedContacts[1].a !== satCircleA ||
  mixedContacts[1].b !== satCircleB
) {
  throw new Error("a mixed pair list does not return overlapping contacts in pair order");
}

const refreshWorld = createWorld(SEED, 600, 300);
refreshWorld.bodies = [];
const refreshA = makeFallingCircle(refreshWorld, { x: 100, y: 100 }, 15);
const refreshB = makeFallingCircle(refreshWorld, { x: 128, y: 100 }, 15);
stepWorld(refreshWorld);
if (
  refreshWorld.contacts.length !== 1 ||
  refreshWorld.contacts[0].a !== refreshA ||
  refreshWorld.contacts[0].b !== refreshB
) {
  throw new Error("stepWorld did not refresh the contact list");
}
refreshB.position.x = 400;
refreshB.position.y = 100;
refreshB.velocity.x = 0;
refreshB.velocity.y = 0;
stepWorld(refreshWorld);
if (refreshWorld.contacts.length !== 0) throw new Error("world contacts kept a separated pair");

const polygonFloorWorld = createWorld(SEED, 400, 300);
polygonFloorWorld.bodies = [];
const droppedSquare = makePolygon(polygonFloorWorld, { x: 200, y: 60 }, squarePoints(10), 1);
for (let tick = 0; tick < 600; tick += 1) stepWorld(polygonFloorWorld);
const droppedBounds = bodyBounds(droppedSquare);
if (Math.abs(droppedBounds.maxY - polygonFloorWorld.height) > 1e-9) {
  throw new Error("a polygon did not rest on the floor by its bounds");
}
if (Math.abs(droppedSquare.velocity.x) > 1e-9 || Math.abs(droppedSquare.velocity.y) > 1e-9) {
  throw new Error("a settled polygon still moves");
}
const wallWorld = createWorld(SEED, 400, 300);
wallWorld.bodies = [];
const wallBox = makePolygon(wallWorld, { x: 10, y: 150 }, squarePoints(10), 1);
wallBox.velocity.x = -50;
stepWorld(wallWorld);
const wallBounds = bodyBounds(wallBox);
if (wallBounds.minX < 0) throw new Error("a polygon crossed the left wall");
if (!(wallBox.velocity.x > 0)) throw new Error("a wall hit did not reflect horizontal velocity");
console.log("ok");
