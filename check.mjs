// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, grabbable lookup and drawing colors.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { outlineContains, nearestGrabbable, GRAB_RADIUS } from "./js/interaction.js";
import { KIND_COLORS, BACKGROUND_COLOR } from "./js/render.js";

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

const grabbed = createWorld(SEED, 960, 540);
const body = grabbed.bodies[0];
const bodyStart = { ...body.position };
const point = { x: bodyStart.x + 200, y: bodyStart.y };
body.sleeping = true;
recordEvent(grabbed, { type: "grab", targetId: body.id, point });
if (grabbed.grab === null || grabbed.grab.target !== body) throw new Error("grab event did not set world.grab");
const constraintCount = grabbed.constraints.length;
stepWorld(grabbed);
if (body.sleeping || !(body.position.x > bodyStart.x)) throw new Error("grab did not wake and pull its body");
if (!(body.position.x < point.x - 1)) throw new Error("grab placed the body on the point");
if (grabbed.constraints.length !== constraintCount) throw new Error("grab entered the constraint list");
const movedPoint = { x: bodyStart.x + 100, y: bodyStart.y + 20 };
recordEvent(grabbed, { type: "move", point: movedPoint });
if (grabbed.grab.point.x !== movedPoint.x || grabbed.grab.point.y !== movedPoint.y) {
  throw new Error("move event did not update the grab point");
}
recordEvent(grabbed, { type: "release" });
if (grabbed.grab !== null) throw new Error("release event did not clear world.grab");
const particleGrab = createWorld(SEED, 960, 540);
const freeParticle = particleGrab.particles.find((particle) => !particle.pinned);
recordEvent(particleGrab, { type: "grab", targetId: freeParticle.id, point: { ...freeParticle.position } });
if (particleGrab.grab === null || particleGrab.grab.target !== freeParticle) {
  throw new Error("grab event did not find a particle by id");
}
recordEvent(particleGrab, { type: "release" });
let missingTargetThrew = false;
try {
  applyEvent(particleGrab, { tick: 0, type: "grab", targetId: -1, point: { x: 0, y: 0 } });
} catch {
  missingTargetThrew = true;
}
if (!missingTargetThrew) throw new Error("grab with an unknown id did not throw");
let moveWithoutGrabThrew = false;
try {
  applyEvent(particleGrab, { tick: 0, type: "move", point: { x: 0, y: 0 } });
} catch {
  moveWithoutGrabThrew = true;
}
if (!moveWithoutGrabThrew) throw new Error("move with no active grab did not throw");
let releaseWithoutGrabThrew = false;
try {
  applyEvent(particleGrab, { tick: 0, type: "release" });
} catch {
  releaseWithoutGrabThrew = true;
}
if (!releaseWithoutGrabThrew) throw new Error("release with no active grab did not throw");

const grabbableWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 100, y: 118 }, pinned: false },
    { id: 4, position: { x: 100, y: 110 }, pinned: false },
  ],
  bodies: [{ id: 3, kind: "circle", position: { x: 100, y: 100 }, radius: 30 }],
};
const nearParticle = nearestGrabbable(grabbableWorld, { x: 100, y: 120 });
if (nearParticle === null || nearParticle.id !== 2) {
  throw new Error("nearestGrabbable did not prefer the nearest unpinned particle within its radius");
}
const pinnedWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 100, y: 200 }, pinned: false },
  ],
  bodies: [{ id: 3, kind: "circle", position: { x: 100, y: 100 }, radius: 30 }],
};
const skippedPinned = nearestGrabbable(pinnedWorld, { x: 100, y: 102 });
if (skippedPinned === null || skippedPinned.id !== 3) {
  throw new Error("nearestGrabbable did not skip a pinned particle for the body under the point");
}
const bodyWorld = {
  particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: false }],
  bodies: [{ id: 2, kind: "circle", position: { x: 300, y: 300 }, radius: 20 }],
};
const insideBody = nearestGrabbable(bodyWorld, { x: 310, y: 300 });
if (insideBody === null || insideBody.id !== 2) {
  throw new Error("nearestGrabbable did not find the body whose outline contains the point");
}
if (nearestGrabbable(bodyWorld, { x: 500, y: 500 }) !== null) {
  throw new Error("nearestGrabbable did not return null on empty space");
}
if (nearestGrabbable(bodyWorld, { x: GRAB_RADIUS + 1, y: 0 }) !== null) {
  throw new Error("nearestGrabbable grabbed a particle beyond its radius");
}

const square = {
  kind: "polygon",
  points: [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ],
};
if (!outlineContains(square, { x: 5, y: 5 })) throw new Error("outlineContains returned false inside a polygon outline");
if (outlineContains(square, { x: 15, y: 5 }) || outlineContains(square, { x: 5, y: -1 })) {
  throw new Error("outlineContains returned true outside a polygon outline");
}
const circleOutline = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
if (!outlineContains(circleOutline, { x: 3, y: 4 }) || outlineContains(circleOutline, { x: 11, y: 0 })) {
  throw new Error("outlineContains is wrong for a circle outline");
}

for (const kind of ["constraint", "pinnedParticle", "freeParticle"]) {
  if (!(kind in KIND_COLORS)) throw new Error(`missing kind color ${kind}`);
}
const colors = [
  ...Object.values(KIND_COLORS),
  ...Object.values(MATERIALS).map((material) => material.color),
  BACKGROUND_COLOR,
].map((color) => color.toLowerCase());
if (colors.some((color) => !/^#[0-9a-f]{6}$/.test(color))) {
  throw new Error("a drawing color is not a six digit hex value");
}
if (new Set(colors).size !== colors.length) {
  throw new Error("kind, material and background colors are not all distinct");
}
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
