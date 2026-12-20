// Headless deterministic check for ids, outlines, masses, floor settle, the grab pull, recorded events, polygon bodies, spatial hash pairs and SAT contacts.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, bodyBounds, makePolygon, makeFallingCircle } from "./js/bodies.js";
import { candidatePairs, CELL_SIZE } from "./js/spatialHash.js";
import { contactBetween } from "./js/sat.js";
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
const sample = first.bodies[1];
const discMass = sample.density * Math.PI * sample.radius * sample.radius;
if (Math.abs(sample.mass - discMass) > 1e-9 || Math.abs(sample.inertia - 0.5 * discMass * sample.radius * sample.radius) > 1e-9) {
  throw new Error("circle mass and inertia do not follow the disc formulas");
}
for (const rigid of first.bodies) {
  if (Math.abs(rigid.position.y - (first.height - rigid.radius)) > 1e-6) {
    throw new Error(`body ${rigid.id} did not settle one radius above the floor`);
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

const squarePoints = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const polygonWorld = createWorld(SEED, 960, 540);
const polygon = makePolygon(polygonWorld, { x: 100, y: 80 }, squarePoints, 2);
if (Math.abs(polygon.mass - 2 * 400) > 1e-9) throw new Error("polygon mass is wrong");
const expectedInertia = (2 * (20 * 20 + 20 * 20) * 400) / 12;
if (Math.abs(polygon.inertia - expectedInertia) > 1e-9) throw new Error("polygon inertia is wrong");
const polygonOutline = bodyOutline(polygon);
if (polygonOutline.kind !== "polygon" || polygonOutline.points.length !== 4) {
  throw new Error("polygon outline is wrong");
}
polygon.angle = Math.PI / 2;
const rotatedOutline = bodyOutline(polygon);
const vertexIndex = polygon.vertices.findIndex(
  (vertex) => Math.abs(vertex.x - 10) < 1e-9 && Math.abs(vertex.y - 10) < 1e-9,
);
if (vertexIndex < 0) throw new Error("square vertex (10, 10) is missing");
const mapped = rotatedOutline.points[vertexIndex];
if (Math.abs(mapped.x - 90) > 1e-9 || Math.abs(mapped.y - 90) > 1e-9) {
  throw new Error("rotated polygon vertex does not map to (90, 90)");
}
const wallPolygonWorld = createWorld(SEED, 960, 540);
const wallPolygon = makePolygon(wallPolygonWorld, { x: 30, y: 50 }, squarePoints);
wallPolygon.velocity.x = -200;
for (let tick = 0; tick < 600; tick += 1) stepWorld(wallPolygonWorld);
if (bodyBounds(wallPolygon).minX < 0) throw new Error("polygon crossed the left wall");
if (Math.abs(bodyBounds(wallPolygon).maxY - wallPolygonWorld.height) > 1e-6) {
  throw new Error("polygon did not rest on the floor");
}

for (const clusterCount of [32, 128]) {
  const hashWorld = createWorld(SEED, 960, 540);
  hashWorld.bodies.length = 0;
  const clusterRng = createRng(SEED);
  const columns = 8;
  for (let index = 0; index < clusterCount; index += 1) {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const centerX = (column * 8 + 4.5) * CELL_SIZE;
    const centerY = (row * 8 + 4.5) * CELL_SIZE;
    for (let member = 0; member < 2; member += 1) {
      const jitterX = clusterRng.next() * 4 - 2;
      const jitterY = clusterRng.next() * 4 - 2;
      makeFallingCircle(hashWorld, { x: centerX + jitterX, y: centerY + jitterY }, 6);
    }
  }
  const pairs = candidatePairs(hashWorld.bodies, bodyBounds);
  if (pairs.length !== clusterCount) {
    throw new Error(`spatial hash returned ${pairs.length} candidate pairs for ${clusterCount} clusters`);
  }
  const pairKeys = new Set();
  for (const [pairA, pairB] of pairs) {
    if (!(pairA.id < pairB.id)) {
      throw new Error("candidate pair ids are not distinct and ordered lower first");
    }
    pairKeys.add(`${pairA.id}:${pairB.id}`);
  }
  if (pairKeys.size !== pairs.length) throw new Error("candidate pairs contain duplicates");
}

const satWorld = createWorld(SEED, 960, 540);
const squareA = makePolygon(satWorld, { x: 100, y: 100 }, squarePoints);
const squareB = makePolygon(satWorld, { x: 118, y: 100 }, squarePoints);
const squareContact = contactBetween(bodyOutline(squareA), bodyOutline(squareB));
if (squareContact === null) throw new Error("overlapping squares gave no contact");
if (Math.abs(squareContact.normal.x - 1) > 1e-9 || Math.abs(squareContact.normal.y) > 1e-9) {
  throw new Error("square contact normal is wrong");
}
if (Math.abs(squareContact.penetration - 2) > 1e-9) throw new Error("square contact penetration is wrong");
if (squareContact.points.length < 1 || squareContact.points.length > 2) {
  throw new Error("square contact has an invalid point count");
}
const circleA = makeFallingCircle(satWorld, { x: 0, y: 0 }, 10);
const circleB = makeFallingCircle(satWorld, { x: 15, y: 0 }, 10);
const circleContact = contactBetween(bodyOutline(circleA), bodyOutline(circleB));
if (circleContact === null) throw new Error("overlapping circles gave no contact");
if (Math.abs(circleContact.normal.x - 1) > 1e-9 || Math.abs(circleContact.normal.y) > 1e-9) {
  throw new Error("circle contact normal is wrong");
}
if (Math.abs(circleContact.penetration - 5) > 1e-9) throw new Error("circle contact penetration is wrong");
if (
  circleContact.points.length !== 1 ||
  Math.abs(circleContact.points[0].x - 7.5) > 1e-9 ||
  Math.abs(circleContact.points[0].y) > 1e-9
) {
  throw new Error("circle contact point is wrong");
}
const circleSquare = makeFallingCircle(satWorld, { x: 90, y: 100 }, 15);
const squareC = makePolygon(satWorld, { x: 110, y: 100 }, squarePoints);
const circleSquareContact = contactBetween(bodyOutline(circleSquare), bodyOutline(squareC));
if (circleSquareContact === null) throw new Error("overlapping circle and square gave no contact");
if (
  Math.abs(circleSquareContact.normal.x - 1) > 1e-9 ||
  Math.abs(circleSquareContact.normal.y) > 1e-9
) {
  throw new Error("circle to square contact normal is wrong");
}
if (Math.abs(circleSquareContact.penetration - 5) > 1e-9) {
  throw new Error("circle to square contact penetration is wrong");
}
if (
  circleSquareContact.points.length !== 1 ||
  Math.abs(circleSquareContact.points[0].x - 100) > 1e-9 ||
  Math.abs(circleSquareContact.points[0].y - 100) > 1e-9
) {
  throw new Error("circle to square contact point is wrong");
}
const reversedContact = contactBetween(bodyOutline(squareC), bodyOutline(circleSquare));
if (reversedContact === null) throw new Error("reversed circle and square gave no contact");
if (
  Math.abs(reversedContact.normal.x + 1) > 1e-9 ||
  Math.abs(reversedContact.normal.y) > 1e-9
) {
  throw new Error("reversed circle and square contact normal is wrong");
}
if (Math.abs(reversedContact.penetration - 5) > 1e-9) {
  throw new Error("reversed circle and square contact penetration is wrong");
}
if (
  reversedContact.points.length !== 1 ||
  Math.abs(reversedContact.points[0].x - 100) > 1e-9 ||
  Math.abs(reversedContact.points[0].y - 100) > 1e-9
) {
  throw new Error("reversed circle and square contact point is wrong");
}
const separatedA = makeFallingCircle(satWorld, { x: 0, y: 200 }, 10);
const separatedB = makeFallingCircle(satWorld, { x: 30, y: 200 }, 10);
if (contactBetween(bodyOutline(separatedA), bodyOutline(separatedB)) !== null) {
  throw new Error("separated circles returned a contact");
}
console.log("ok");
