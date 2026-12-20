// Headless deterministic check for the opening world state, ids, circle and polygon body mass, inertia and outlines, floor settling, the grab pull, recorded events, spatial hash candidate pairs and SAT contacts.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { makeFallingCircle, makeConvexPolygon, bodyOutline } from "./js/bodies.js";
import { CELL_SIZE, rebuildSpatialHash } from "./js/spatialHash.js";
import { outlineContact } from "./js/narrowphase.js";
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
for (const body of first.bodies) {
  const mass = Math.PI * body.radius * body.radius * body.density;
  const inertia = 0.5 * mass * body.radius * body.radius;
  if (Math.abs(body.mass - mass) > 1e-9) throw new Error("body mass does not follow the disc area formula");
  if (Math.abs(body.inertia - inertia) > 1e-9) throw new Error("body inertia does not follow the disc formula");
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
for (const body of first.bodies) {
  if (Math.abs(body.position.y - (first.height - body.radius)) > 1e-6) {
    throw new Error(`body ${body.id} did not settle one radius above the floor`);
  }
  if (Math.abs(body.velocity.y) > 1e-6) throw new Error(`body ${body.id} did not come to rest on the floor`);
}
const outline = bodyOutline(first.bodies[0]);
if (outline.kind !== "circle" || outline.radius !== first.bodies[0].radius) throw new Error("circle outline is wrong");

const squareVertices = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const shapeWorld = createWorld(SEED, 960, 540);
const polygonShape = makeConvexPolygon(shapeWorld, { x: 100, y: 100 }, squareVertices, 2);
if (polygonShape.kind !== "polygon") throw new Error("polygon maker did not create a polygon body");
if (Math.abs(polygonShape.mass - 800) > 1e-6) throw new Error("polygon mass does not follow polygon area and density");
if (Math.abs(polygonShape.inertia - (2 * 8 * 10000) / 3) > 1e-6) {
  throw new Error("polygon inertia does not follow the polygon second moment");
}
const zeroAnglePolygonPoints = [
  { x: 90, y: 90 },
  { x: 110, y: 90 },
  { x: 110, y: 110 },
  { x: 90, y: 110 },
];
const polygonOutline = bodyOutline(polygonShape);
if (polygonOutline.kind !== "polygon" || polygonOutline.points.length !== zeroAnglePolygonPoints.length) {
  throw new Error("polygon outline is not a four-point polygon");
}
for (let index = 0; index < zeroAnglePolygonPoints.length; index += 1) {
  const point = polygonOutline.points[index];
  const expected = zeroAnglePolygonPoints[index];
  if (Math.abs(point.x - expected.x) > 1e-9 || Math.abs(point.y - expected.y) > 1e-9) {
    throw new Error(`angle zero polygon outline point ${index} is wrong`);
  }
}
polygonShape.angle = Math.PI / 2;
const rotatedPolygonPoints = [
  { x: 110, y: 90 },
  { x: 110, y: 110 },
  { x: 90, y: 110 },
  { x: 90, y: 90 },
];
const rotatedOutline = bodyOutline(polygonShape);
if (rotatedOutline.kind !== "polygon" || rotatedOutline.points.length !== rotatedPolygonPoints.length) {
  throw new Error("rotated polygon outline is not a four-point polygon");
}
for (let index = 0; index < rotatedPolygonPoints.length; index += 1) {
  const point = rotatedOutline.points[index];
  const expected = rotatedPolygonPoints[index];
  if (Math.abs(point.x - expected.x) > 1e-9 || Math.abs(point.y - expected.y) > 1e-9) {
    throw new Error(`rotated polygon outline point ${index} is wrong`);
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

const circleFrom = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
const circleNear = { kind: "circle", center: { x: 12, y: 0 }, radius: 10 };
const circleFar = { kind: "circle", center: { x: 25, y: 0 }, radius: 10 };
const square = {
  kind: "polygon",
  points: [
    { x: -10, y: -10 },
    { x: 10, y: -10 },
    { x: 10, y: 10 },
    { x: -10, y: 10 },
  ],
};
const squareNear = {
  kind: "polygon",
  points: [
    { x: 5, y: -10 },
    { x: 25, y: -10 },
    { x: 25, y: 10 },
    { x: 5, y: 10 },
  ],
};
const squareFar = {
  kind: "polygon",
  points: [
    { x: 15, y: -10 },
    { x: 35, y: -10 },
    { x: 35, y: 10 },
    { x: 15, y: 10 },
  ],
};
const box = {
  kind: "polygon",
  points: [
    { x: -5, y: -10 },
    { x: 5, y: -10 },
    { x: 5, y: 10 },
    { x: -5, y: 10 },
  ],
};
const circleAgainstBox = { kind: "circle", center: { x: -8, y: 0 }, radius: 5 };
const circleOutsideBox = { kind: "circle", center: { x: -12, y: 0 }, radius: 5 };
const contactCases = [
  ["circle pair contact", circleFrom, circleNear, { x: 1, y: 0 }, 8],
  ["separated circle pair", circleFrom, circleFar, null],
  ["polygon pair contact", square, squareNear, { x: 1, y: 0 }, 5],
  ["separated polygon pair", square, squareFar, null],
  ["circle-polygon contact", circleAgainstBox, box, { x: 1, y: 0 }, 2],
  ["polygon-circle contact", box, circleAgainstBox, { x: -1, y: 0 }, 2],
  ["separated circle and polygon", circleOutsideBox, box, null],
];
for (const [label, outlineA, outlineB, normal, depth] of contactCases) {
  const contact = outlineContact(outlineA, outlineB);
  if (normal === null) {
    if (contact !== null) throw new Error(`${label} reported a contact`);
    continue;
  }
  if (contact === null) throw new Error(`${label} produced no contact`);
  if (Math.abs(contact.normal.x - normal.x) > 1e-9 || Math.abs(contact.normal.y - normal.y) > 1e-9) {
    throw new Error(`${label} normal is wrong`);
  }
  if (Math.abs(contact.depth - depth) > 1e-9) throw new Error(`${label} depth is wrong`);
}

const overlap = createWorld(SEED, 960, 540);
const seedCircle = overlap.bodies[0];
makeFallingCircle(overlap, { x: seedCircle.position.x, y: seedCircle.position.y }, 18);
stepWorld(overlap);
const added = overlap.bodies[3];
const pairFound =
  overlap.candidatePairs.some((pair) => pair.a === seedCircle && pair.b === added) &&
  overlap.contacts.some((entry) => entry.a === seedCircle && entry.b === added);
if (!pairFound) throw new Error("stepWorld did not report the overlapping pair as a candidate and a contact");
const overlapped = overlap.contacts.find((entry) => entry.a === seedCircle && entry.b === added);
if (!(overlapped.depth > 0)) throw new Error("contact depth is not positive");
if (Math.abs(Math.hypot(overlapped.normal.x, overlapped.normal.y) - 1) > 1e-9) {
  throw new Error("contact normal is not unit length");
}

const polygonWorld = createWorld(SEED, 960, 540);
const polygonA = makeConvexPolygon(polygonWorld, { x: 200, y: 300 }, squareVertices);
const polygonB = makeConvexPolygon(polygonWorld, { x: 215, y: 300 }, squareVertices);
const polygonC = makeConvexPolygon(polygonWorld, { x: 420, y: 300 }, squareVertices);
const polygonCircle = makeFallingCircle(polygonWorld, { x: 408, y: 300 }, 5);
stepWorld(polygonWorld);
if (!polygonWorld.candidatePairs.some((pair) => pair.a === polygonA && pair.b === polygonB)) {
  throw new Error("stepWorld did not report the overlapping polygon pair as a candidate");
}
if (!polygonWorld.candidatePairs.some((pair) => pair.a === polygonC && pair.b === polygonCircle)) {
  throw new Error("stepWorld did not report the overlapping polygon and circle as a candidate");
}
const polygonPairContact = polygonWorld.contacts.find((entry) => entry.a === polygonA && entry.b === polygonB);
if (polygonPairContact === undefined) throw new Error("stepWorld reported no polygon-polygon contact");
if (Math.abs(polygonPairContact.normal.x - 1) > 1e-9 || Math.abs(polygonPairContact.normal.y) > 1e-9) {
  throw new Error("polygon-polygon contact normal is wrong");
}
if (Math.abs(polygonPairContact.depth - 5) > 1e-9) throw new Error("polygon-polygon contact depth is wrong");
const polygonCircleContact = polygonWorld.contacts.find((entry) => entry.a === polygonC && entry.b === polygonCircle);
if (polygonCircleContact === undefined) throw new Error("stepWorld reported no polygon-circle contact");
if (Math.abs(polygonCircleContact.normal.x + 1) > 1e-9 || Math.abs(polygonCircleContact.normal.y) > 1e-9) {
  throw new Error("polygon-circle contact normal is wrong");
}
if (Math.abs(polygonCircleContact.depth - 3) > 1e-9) throw new Error("polygon-circle contact depth is wrong");

const candidateCounts = {};
for (const count of [256, 512]) {
  const side = Math.ceil(Math.sqrt(count)) * CELL_SIZE;
  const spread = createWorld(SEED, side, side);
  for (let index = 0; index < count; index += 1) {
    const position = { x: spread.rng.next() * side, y: spread.rng.next() * side };
    makeFallingCircle(spread, position, 8);
  }
  rebuildSpatialHash(spread);
  candidateCounts[count] = spread.candidatePairs.length;
}
if (!(candidateCounts[256] > 0)) throw new Error("spatial hash reported no candidate pairs for 256 bodies");
if (!(candidateCounts[512] > candidateCounts[256])) {
  throw new Error("candidate pairs did not grow with body count");
}
if (candidateCounts[512] > 3 * candidateCounts[256]) {
  throw new Error("candidate pairs grew faster than linearly with body count");
}
console.log("ok");
