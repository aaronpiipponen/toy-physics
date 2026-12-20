// Headless deterministic check for the opening world state, ids, circle and polygon outlines, rigid body mass, floor contact, spatial hash pairs, SAT contacts, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygonBody } from "./js/bodies.js";
import { candidatePairs } from "./js/spatial-hash.js";
import { contactBetween } from "./js/narrowphase.js";
import { recordEvent, applyEvent } from "./js/events.js";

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

const droppedWorld = createWorld(SEED, 960, 540);
const dropped = makeFallingCircle(droppedWorld, { x: 700, y: 60 }, 20, 3);
const expectedMass = 3 * Math.PI * 20 * 20;
const expectedInertia = 0.5 * expectedMass * 20 * 20;
if (Math.abs(dropped.mass - expectedMass) > 1e-9 || Math.abs(dropped.inertia - expectedInertia) > 1e-9) {
  throw new Error("circle mass or inertia does not follow the disc formulas");
}
for (let tick = 0; tick < 600; tick += 1) stepWorld(droppedWorld);
if (Math.abs(dropped.position.y - (droppedWorld.height - dropped.radius)) > 1e-6) {
  throw new Error("dropped circle did not settle one radius above the floor");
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
const rectLocal = [
  { x: -12, y: -8 },
  { x: 12, y: -8 },
  { x: 12, y: 8 },
  { x: -12, y: 8 },
];
const rectBody = makePolygonBody(polygonWorld, { x: 300, y: 200 }, rectLocal, 2);
const rectExpectedMass = 2 * 24 * 16;
const rectExpectedInertia = (2 * (24 * 24 * 24 * 16 + 24 * 16 * 16 * 16)) / 12;
if (rectBody.kind !== "polygon" || rectBody.angle !== 0 || rectBody.angularVelocity !== 0) {
  throw new Error("polygon body did not start unrotated and at rest");
}
if (
  Math.abs(rectBody.mass - rectExpectedMass) > 1e-9 ||
  Math.abs(rectBody.inertia - rectExpectedInertia) > 1e-9
) {
  throw new Error("polygon mass or inertia does not follow the rectangle formulas");
}
const rectOutline = bodyOutline(rectBody);
if (rectOutline.kind !== "polygon" || rectOutline.points.length !== 4) {
  throw new Error("polygon outline is missing its four points");
}
for (let index = 0; index < rectOutline.points.length; index += 1) {
  const expectedX = rectLocal[index].x + rectBody.position.x;
  const expectedY = rectLocal[index].y + rectBody.position.y;
  if (
    Math.abs(rectOutline.points[index].x - expectedX) > 1e-9 ||
    Math.abs(rectOutline.points[index].y - expectedY) > 1e-9
  ) {
    throw new Error("unrotated polygon outline does not match its vertices");
  }
}
rectBody.angle = Math.PI / 6;
const rotatedOutline = bodyOutline(rectBody);
const rectCos = Math.cos(rectBody.angle);
const rectSin = Math.sin(rectBody.angle);
for (let index = 0; index < rotatedOutline.points.length; index += 1) {
  const expectedX =
    rectLocal[index].x * rectCos - rectLocal[index].y * rectSin + rectBody.position.x;
  const expectedY =
    rectLocal[index].x * rectSin + rectLocal[index].y * rectCos + rectBody.position.y;
  if (
    Math.abs(rotatedOutline.points[index].x - expectedX) > 1e-9 ||
    Math.abs(rotatedOutline.points[index].y - expectedY) > 1e-9
  ) {
    throw new Error("rotated polygon outline does not match its rotated vertices");
  }
}

const floorPolygonWorld = createWorld(SEED, 960, 540);
const droppedRect = makePolygonBody(floorPolygonWorld, { x: 700, y: 60 }, rectLocal);
for (let tick = 0; tick < 600; tick += 1) stepWorld(floorPolygonWorld);
const droppedRectOutline = bodyOutline(droppedRect);
let droppedRectLowestY = -Infinity;
for (const point of droppedRectOutline.points) {
  if (point.y > droppedRectLowestY) droppedRectLowestY = point.y;
}
if (Math.abs(droppedRectLowestY - floorPolygonWorld.height) > 1e-6) {
  throw new Error("dropped rectangle did not settle its lowest point on the floor");
}
if (!Number.isFinite(droppedRect.position.x) || !Number.isFinite(droppedRect.position.y)) {
  throw new Error("dropped rectangle position is not finite");
}

const spreadPairCounts = [];
for (const spread of [
  { count: 200, width: 960 },
  { count: 400, width: 1920 },
]) {
  const spreadWorld = createWorld(SEED, spread.width, 540);
  spreadWorld.bodies.length = 0;
  const spreadRng = createRng(SEED);
  for (let index = 0; index < spread.count; index += 1) {
    const spreadX = 12 + spreadRng.next() * (spread.width - 24);
    const spreadY = 12 + spreadRng.next() * (540 - 24);
    makeFallingCircle(spreadWorld, { x: spreadX, y: spreadY }, 6);
  }
  const spreadPairs = candidatePairs(spreadWorld.bodies, 64);
  const spreadKeys = new Set();
  for (let index = 0; index < spreadPairs.length; index += 1) {
    const spreadPair = spreadPairs[index];
    if (!(spreadPair.a.id < spreadPair.b.id)) {
      throw new Error("candidate pair is not ordered by body id");
    }
    const spreadKey = `${spreadPair.a.id}:${spreadPair.b.id}`;
    if (spreadKeys.has(spreadKey)) throw new Error("candidate pairs repeat");
    spreadKeys.add(spreadKey);
    if (index > 0) {
      const previousPair = spreadPairs[index - 1];
      if (
        previousPair.a.id > spreadPair.a.id ||
        (previousPair.a.id === spreadPair.a.id && previousPair.b.id > spreadPair.b.id)
      ) {
        throw new Error("candidate pairs are not sorted by body id");
      }
    }
  }
  if (spreadPairs.length === 0) throw new Error("seeded spread produced no candidate pairs");
  spreadPairCounts.push(spreadPairs.length);
}
if (spreadPairCounts[1] > 2.5 * spreadPairCounts[0]) {
  throw new Error("candidate pair count grows faster than linearly with body count");
}

const tripleWorld = createWorld(SEED, 960, 540);
tripleWorld.bodies.length = 0;
const tripleNearA = makeFallingCircle(tripleWorld, { x: 100, y: 100 }, 6);
const tripleNearB = makeFallingCircle(tripleWorld, { x: 110, y: 100 }, 6);
const tripleFar = makeFallingCircle(tripleWorld, { x: 300, y: 100 }, 6);
const triplePairs = candidatePairs(tripleWorld.bodies, 64);
const tripleHasNear =
  triplePairs.some((pair) => pair.a === tripleNearA && pair.b === tripleNearB);
const tripleHasFar =
  triplePairs.some((pair) => pair.a === tripleFar || pair.b === tripleFar);
if (!tripleHasNear || tripleHasFar) {
  throw new Error("candidatePairs did not report only the nearby pair");
}

const contactWorld = createWorld(SEED, 960, 540);
contactWorld.bodies.length = 0;
const circleA = makeFallingCircle(contactWorld, { x: 700, y: 100 }, 10);
const circleB = makeFallingCircle(contactWorld, { x: 710, y: 100 }, 10);
const circleContact = contactBetween(circleA, circleB);
if (circleContact === null) throw new Error("overlapping circles produced no contact");
if (circleContact.a !== circleA || circleContact.b !== circleB) {
  throw new Error("circle contact did not carry the input bodies");
}
if (
  Math.abs(circleContact.normal.x - 1) > 1e-9 ||
  Math.abs(circleContact.normal.y) > 1e-9 ||
  Math.abs(circleContact.depth - 10) > 1e-9 ||
  Math.abs(circleContact.point.x - 705) > 1e-9 ||
  Math.abs(circleContact.point.y - 100) > 1e-9
) {
  throw new Error("circle contact normal, depth or point is wrong");
}

const smallRectLocal = [
  { x: -4, y: -4 },
  { x: 4, y: -4 },
  { x: 4, y: 4 },
  { x: -4, y: 4 },
];
const circleRectBody = makePolygonBody(contactWorld, { x: 712, y: 100 }, smallRectLocal);
const circleRectContact = contactBetween(circleA, circleRectBody);
if (circleRectContact === null) throw new Error("overlapping circle and rectangle produced no contact");
if (circleRectContact.a !== circleA || circleRectContact.b !== circleRectBody) {
  throw new Error("circle-rectangle contact did not carry the input bodies");
}
if (
  Math.abs(circleRectContact.normal.x - 1) > 1e-9 ||
  Math.abs(circleRectContact.normal.y) > 1e-9 ||
  Math.abs(circleRectContact.depth - 2) > 1e-9 ||
  !Number.isFinite(circleRectContact.point.x) ||
  !Number.isFinite(circleRectContact.point.y)
) {
  throw new Error("circle-rectangle contact normal, depth or point is wrong");
}

const squareLocal = [
  { x: -6, y: -6 },
  { x: 6, y: -6 },
  { x: 6, y: 6 },
  { x: -6, y: 6 },
];
const squareA = makePolygonBody(contactWorld, { x: 800, y: 200 }, squareLocal);
const squareB = makePolygonBody(contactWorld, { x: 808, y: 200 }, squareLocal);
const squareContact = contactBetween(squareA, squareB);
if (squareContact === null) throw new Error("overlapping rectangles produced no contact");
if (squareContact.a !== squareA || squareContact.b !== squareB) {
  throw new Error("rectangle contact did not carry the input bodies");
}
if (
  Math.abs(squareContact.normal.x - 1) > 1e-9 ||
  Math.abs(squareContact.normal.y) > 1e-9 ||
  Math.abs(squareContact.depth - 4) > 1e-9 ||
  !Number.isFinite(squareContact.point.x) ||
  !Number.isFinite(squareContact.point.y)
) {
  throw new Error("rectangle contact normal, depth or point is wrong");
}

const farCircleA = makeFallingCircle(contactWorld, { x: 200, y: 500 }, 10);
const farCircleB = makeFallingCircle(contactWorld, { x: 250, y: 500 }, 10);
if (contactBetween(farCircleA, farCircleB) !== null) {
  throw new Error("separated circles produced a contact");
}
const farCircleC = makeFallingCircle(contactWorld, { x: 300, y: 500 }, 10);
const farRect = makePolygonBody(contactWorld, { x: 340, y: 500 }, smallRectLocal);
if (contactBetween(farCircleC, farRect) !== null) {
  throw new Error("separated circle and rectangle produced a contact");
}
const farSquareA = makePolygonBody(contactWorld, { x: 400, y: 300 }, squareLocal);
const farSquareB = makePolygonBody(contactWorld, { x: 450, y: 300 }, squareLocal);
if (contactBetween(farSquareA, farSquareB) !== null) {
  throw new Error("separated rectangles produced a contact");
}

const contactStepWorld = createWorld(SEED, 960, 540);
contactStepWorld.bodies.length = 0;
const overlapA = makeFallingCircle(contactStepWorld, { x: 700, y: 100 }, 20);
const overlapB = makeFallingCircle(contactStepWorld, { x: 730, y: 100 }, 20);
stepWorld(contactStepWorld);
if (
  contactStepWorld.contacts.length !== 1 ||
  contactStepWorld.contacts[0].a !== overlapA ||
  contactStepWorld.contacts[0].b !== overlapB
) {
  throw new Error("stepRigidBodies did not rebuild the overlapping contact");
}
overlapB.position.x = 900;
overlapB.position.y = 500;
stepWorld(contactStepWorld);
if (contactStepWorld.contacts.length !== 0) {
  throw new Error("world contacts did not rebuild after the bodies separated");
}

console.log("ok");
