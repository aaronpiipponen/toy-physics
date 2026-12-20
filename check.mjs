// Headless deterministic check for the opening world state, ids, outlines, rigid-body mass, inertia and floor rest, materials, impulse contacts, off-center rotation, sleeping, stacks, the spatial hash, SAT contacts, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import {
  bodyBounds,
  bodyOutline,
  makeFallingCircle,
  makePolygon,
  materialPair,
} from "./js/bodies.js";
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
const clothWorld = createWorld(SEED, 960, 540);
const openingPinned = clothWorld.particles.filter((particle) => particle.pinned);
const corner = clothWorld.particles[0];
const freeParticle = clothWorld.particles[1];
const freeStart = { x: freeParticle.position.x, y: freeParticle.position.y };
if (
  openingPinned.length !== 1 ||
  !corner.pinned ||
  corner.position.x !== 120 ||
  corner.position.y !== 60
) {
  throw new Error("opening cloth patch is not pinned at its top-left corner");
}
for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
if (!(freeParticle.position.y > freeStart.y + 1)) {
  throw new Error("opening cloth patch did not move under gravity");
}
if (corner.position.x !== 120 || corner.position.y !== 60) {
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

console.log("ok");
