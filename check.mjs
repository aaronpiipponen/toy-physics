// Headless deterministic check for the opening world state, ids, circle and polygon outlines, rigid-body mass, inertia and floor rest, the spatial hash candidate pairs, SAT contacts, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyBounds, bodyOutline, makeFallingCircle, makePolygon } from "./js/bodies.js";
import { findCandidatePairs } from "./js/hash.js";
import { satContact } from "./js/sat.js";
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
for (const body of first.bodies) {
  const expectedMass = body.density * Math.PI * body.radius * body.radius;
  const expectedInertia = 0.5 * expectedMass * body.radius * body.radius;
  if (Math.abs(body.mass - expectedMass) > 1e-9) throw new Error(`body ${body.id} mass does not follow density times disc area`);
  if (Math.abs(body.inertia - expectedInertia) > 1e-9) throw new Error(`body ${body.id} inertia does not follow the disc formula`);
  if (Math.abs(body.position.y - (540 - body.radius)) > 1e-6) throw new Error(`body ${body.id} did not settle one radius above the floor`);
}
const denseWorld = createWorld(SEED, 960, 540);
const dense = makeFallingCircle(denseWorld, { x: 100, y: 100 }, 10, 2);
if (Math.abs(dense.mass - 2 * Math.PI * 100) > 1e-9 || Math.abs(dense.inertia - 0.5 * dense.mass * 100) > 1e-9) {
  throw new Error("density argument does not set mass and inertia");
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
console.log("ok");
