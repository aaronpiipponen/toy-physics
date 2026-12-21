// Headless deterministic check for the opening world state, ids, opening-scene circle placement, circle and polygon body mass, inertia and outlines, floor settling, the grab pull, recorded events, spatial hash candidate pairs, SAT contacts including containment, material colors and prototype material rejection, friction and restitution pairs, polygon wall contact, off-center impulse, centered and off-center stack settling, sleeping and waking, held-body contact and the exported grabbed body step.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { makeFallingCircle, makeConvexPolygon, bodyOutline, MATERIALS, outlineBounds } from "./js/bodies.js";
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

{
  const xFractions = [0.18, 0.32, 0.44];
  for (const [width, height] of [
    [960, 720],
    [390, 650],
  ]) {
    const world = createWorld(SEED, width, height);
    if (world.bodies.length !== 3) throw new Error("opening scene does not place three circles");
    let clothMinX = Infinity;
    let clothMaxX = -Infinity;
    let clothMinY = Infinity;
    let clothMaxY = -Infinity;
    const clothParticleIdLimit = world.bodies[0].id;
    for (const particle of world.particles) {
      if (particle.id >= clothParticleIdLimit) continue;
      clothMinX = Math.min(clothMinX, particle.position.x);
      clothMaxX = Math.max(clothMaxX, particle.position.x);
      clothMinY = Math.min(clothMinY, particle.position.y);
      clothMaxY = Math.max(clothMaxY, particle.position.y);
    }
    const radii = [18, 14, 22];
    for (let index = 0; index < world.bodies.length; index += 1) {
      const body = world.bodies[index];
      if (body.radius !== radii[index]) {
        throw new Error(`opening scene circle ${index} radius does not follow the medium, small, large order`);
      }
      if (
        Math.abs(body.position.x - width * xFractions[index]) > 1e-9 ||
        Math.abs(body.position.y - height * 0.78) > 1e-9
      ) {
        throw new Error(`opening scene circle ${index} is not placed relative to the world size`);
      }
      if (body.position.x - body.radius < 0 || body.position.x + body.radius > width) {
        throw new Error(`opening scene circle ${index} is outside the world width`);
      }
      if (body.position.y - body.radius < 0 || body.position.y + body.radius >= height) {
        throw new Error(`opening scene circle ${index} is not loose above the floor`);
      }
      const overlapsCloth =
        body.position.x - body.radius < clothMaxX &&
        body.position.x + body.radius > clothMinX &&
        body.position.y - body.radius < clothMaxY &&
        body.position.y + body.radius > clothMinY;
      if (overlapsCloth) throw new Error(`opening scene circle ${index} overlaps the cloth patch`);
      if (index > 0) {
        const previous = world.bodies[index - 1];
        if (!(body.position.x - body.radius > previous.position.x + previous.radius)) {
          throw new Error("opening scene circles are not ordered left to right or overlap");
        }
      }
    }
  }
}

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
  [
    "contained circle contact",
    { kind: "circle", center: { x: 0, y: 0 }, radius: 5 },
    {
      kind: "polygon",
      points: [
        { x: -50, y: -50 },
        { x: 50, y: -50 },
        { x: 50, y: 50 },
        { x: -50, y: 50 },
      ],
    },
    { x: 0, y: 1 },
    55,
  ],
  [
    "contained polygon contact",
    {
      kind: "polygon",
      points: [
        { x: -5, y: -5 },
        { x: 5, y: -5 },
        { x: 5, y: 5 },
        { x: -5, y: 5 },
      ],
    },
    {
      kind: "polygon",
      points: [
        { x: -50, y: -50 },
        { x: 50, y: -50 },
        { x: 50, y: 50 },
        { x: -50, y: 50 },
      ],
    },
    { x: 0, y: 1 },
    55,
  ],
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
seedCircle.sleeping = true;
makeFallingCircle(overlap, { x: seedCircle.position.x, y: seedCircle.position.y }, 18);
overlap.bodies[3].sleeping = true;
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
polygonA.sleeping = true;
polygonB.sleeping = true;
polygonC.sleeping = true;
polygonCircle.sleeping = true;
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

const CONTACT_TOLERANCE = 1e-6;
let heldContact = false;

{
  const seenColors = new Set();
  for (const material of Object.values(MATERIALS)) {
    if (material.color === "#232434") throw new Error("a material color matches the page background");
    if (seenColors.has(material.color)) throw new Error(`material color ${material.color} is not distinct`);
    seenColors.add(material.color);
  }
  const world = createWorld(SEED, 960, 540);
  for (const name of ["toString", "constructor", "__proto__"]) {
    let circleThrew = false;
    try {
      makeFallingCircle(world, { x: 100, y: 100 }, 5, 1, name);
    } catch (error) {
      circleThrew = error.message.startsWith("unknown material:");
    }
    if (!circleThrew) {
      throw new Error(`makeFallingCircle did not reject the inherited material key ${name}`);
    }
    let polygonThrew = false;
    try {
      makeConvexPolygon(world, { x: 100, y: 100 }, squareVertices, 1, name);
    } catch (error) {
      polygonThrew = error.message.startsWith("unknown material:");
    }
    if (!polygonThrew) {
      throw new Error(`makeConvexPolygon did not reject the inherited material key ${name}`);
    }
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const defaultCircle = makeFallingCircle(world, { x: 200, y: 200 }, 10);
  const rubberCircle = makeFallingCircle(world, { x: 220, y: 200 }, 10, 1, "rubber");
  defaultCircle.velocity.x = 100;
  stepWorld(world);
  if (Math.abs(defaultCircle.velocity.x - 10) > 1e-6) {
    throw new Error("default circle velocity in the restitution pair is wrong");
  }
  if (Math.abs(rubberCircle.velocity.x - 90) > 1e-6) {
    throw new Error("rubber circle velocity in the restitution pair is wrong");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const defaultCircle = makeFallingCircle(world, { x: 200, y: 200 - 500 / 240 }, 10);
  const rubberCircle = makeFallingCircle(world, { x: 220, y: 200 }, 10, 1, "rubber");
  defaultCircle.velocity.x = 100;
  defaultCircle.velocity.y = 500;
  stepWorld(world);
  if (
    Math.abs(defaultCircle.velocity.x - 10) > 1e-6 ||
    Math.abs(defaultCircle.velocity.y - 446) > 1e-6
  ) {
    throw new Error("default circle velocity in the friction pair is wrong");
  }
  if (
    Math.abs(rubberCircle.velocity.x - 90) > 1e-6 ||
    Math.abs(rubberCircle.velocity.y - 54) > 1e-6
  ) {
    throw new Error("rubber circle velocity in the friction pair is wrong");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const polygonBody = makeConvexPolygon(world, { x: 5, y: 300 }, squareVertices);
  polygonBody.velocity.x = -100;
  stepWorld(world);
  if (Math.abs(polygonBody.velocity.x - 20) > 1e-6) {
    throw new Error("polygon wall contact velocity is wrong");
  }
  if (outlineBounds(bodyOutline(polygonBody)).minX < 0) {
    throw new Error("polygon crossed the left wall");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const rectangle = makeConvexPolygon(
    world,
    { x: 480, y: 500 },
    [
      { x: -15, y: -5 },
      { x: 15, y: -5 },
      { x: 15, y: 5 },
      { x: -15, y: 5 },
    ],
  );
  rectangle.angle = Math.PI / 6;
  rectangle.position.y += world.height - outlineBounds(bodyOutline(rectangle)).maxY;
  rectangle.velocity.y = 50;
  stepWorld(world);
  if (!(rectangle.angularVelocity < 0)) {
    throw new Error("off-center floor impulse did not spin the rectangle");
  }
  if (!(rectangle.angle < Math.PI / 6)) {
    throw new Error("off-center floor impulse did not turn the rectangle");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  const bottom = makeConvexPolygon(world, { x: 480, y: 500 }, squareVertices);
  const middle = makeConvexPolygon(world, { x: 480, y: 475 }, squareVertices);
  const top = makeConvexPolygon(world, { x: 480, y: 450 }, squareVertices);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(world);
  if (!bottom.sleeping || !middle.sleeping || !top.sleeping) {
    throw new Error("stacked polygons did not sleep");
  }
  if (Math.abs(bottom.position.y - 530) > 0.5) {
    throw new Error("bottom stacked polygon did not settle at 530");
  }
  if (Math.abs(middle.position.y - 510) > 0.5) {
    throw new Error("middle stacked polygon did not settle at 510");
  }
  if (Math.abs(top.position.y - 490) > 0.5) {
    throw new Error("top stacked polygon did not settle at 490");
  }
  const resting = [bottom, middle, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [bottom, middle, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("a sleeping stacked polygon moved");
    }
  }
  const mover = makeFallingCircle(world, { x: 464, y: 530 }, 10);
  mover.velocity.x = 200;
  stepWorld(world);
  if (bottom.sleeping) throw new Error("moving circle did not wake the bottom stacked polygon");
}

{
  const world = createWorld(SEED, 960, 540);
  const base = makeConvexPolygon(
    world,
    { x: 700, y: 525 },
    [
      { x: -50, y: -10 },
      { x: 50, y: -10 },
      { x: 50, y: 10 },
      { x: -50, y: 10 },
    ],
  );
  const top = makeConvexPolygon(
    world,
    { x: 740, y: 505 },
    [
      { x: -5, y: -5 },
      { x: 5, y: -5 },
      { x: 5, y: 5 },
      { x: -5, y: 5 },
    ],
  );
  for (let tick = 0; tick < 1200; tick += 1) stepWorld(world);
  if (!base.sleeping || !top.sleeping) {
    throw new Error("off-center top polygon stack did not sleep");
  }
  if (Math.abs(base.position.y - 530) > 0.5) {
    throw new Error("off-center base polygon did not settle at 530");
  }
  if (Math.abs(top.position.y - 515) > 0.5) {
    throw new Error("off-center top polygon did not settle at 515");
  }
  const resting = [base, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [base, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("an off-center top sleeping polygon moved");
    }
  }
}

{
  const world = createWorld(SEED, 960, 540);
  const vertices = [
    { x: -50, y: -10 },
    { x: 50, y: -10 },
    { x: 50, y: 10 },
    { x: -50, y: 10 },
  ];
  const bottom = makeConvexPolygon(world, { x: 700, y: 525 }, vertices);
  const top = makeConvexPolygon(world, { x: 710, y: 500 }, vertices);
  for (let tick = 0; tick < 1200; tick += 1) stepWorld(world);
  if (!bottom.sleeping || !top.sleeping) {
    throw new Error("offset rectangle stack did not sleep");
  }
  if (Math.abs(bottom.position.y - 530) > 0.5) {
    throw new Error("offset bottom rectangle did not settle at 530");
  }
  if (Math.abs(top.position.y - 510) > 0.5) {
    throw new Error("offset top rectangle did not settle at 510");
  }
  const resting = [bottom, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [bottom, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("an offset sleeping rectangle moved");
    }
  }
}

{
  const { stepRigidBodies } = await import("./js/bodies.js");
  const world = createWorld(SEED, 960, 540);
  const body = world.bodies[0];
  body.sleeping = true;
  body.velocity.x = 0;
  body.velocity.y = 0;
  body.angularVelocity = 0;
  body.restTimer = 0;
  world.grab = { target: body, point: { x: body.position.x, y: body.position.y } };
  stepRigidBodies(world, 1 / 240);
  if (body.sleeping || body.restTimer !== 0) {
    throw new Error("exported body step did not wake a sleeping grabbed body");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const heldBody = makeFallingCircle(world, { x: 200, y: 200 }, 18);
  const otherBody = makeFallingCircle(world, { x: 260, y: 200 }, 18, 1000);
  world.grab = { target: heldBody, point: { x: 300, y: 200 } };
  for (let tick = 0; tick < 120; tick += 1) {
    stepWorld(world);
    const contact = outlineContact(bodyOutline(heldBody), bodyOutline(otherBody));
    if (contact !== null && contact.depth > CONTACT_TOLERANCE) {
      throw new Error("held body overlapped another body past the contact tolerance");
    }
    if (heldBody.sleeping) throw new Error("held body fell asleep");
    if (
      world.contacts.some(
        (entry) =>
          (entry.a === heldBody && entry.b === otherBody) ||
          (entry.a === otherBody && entry.b === heldBody),
      )
    ) {
      heldContact = true;
    }
  }
  if (!heldContact) throw new Error("held body never contacted the other body");
}

{
  const world = createWorld(SEED, 960, 540);
  const heldBody = world.bodies[0];
  heldBody.position.y = world.height - heldBody.radius;
  heldBody.velocity.x = 0;
  heldBody.velocity.y = 0;
  heldBody.angularVelocity = 0;
  heldBody.restTimer = 0;
  world.grab = { target: heldBody, point: { x: heldBody.position.x, y: heldBody.position.y } };
  for (let tick = 0; tick < 200; tick += 1) stepWorld(world);
  if (heldBody.sleeping) throw new Error("held body fell asleep while grabbed");
}

console.log("ok");
