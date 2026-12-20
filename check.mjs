// Headless deterministic check for the opening world state, ids, outlines, outline bounds, pointer lookup, drag events, colors and world resize.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, resizeWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, outlineBounds, MATERIALS } from "./js/bodies.js";
import { KIND_COLORS } from "./js/render.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { nearestGrabbable, outlineContains } from "./js/interaction.js";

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
const circle = bodyOutline(first.bodies[0]);
if (circle.kind !== "circle" || circle.radius !== first.bodies[0].radius) throw new Error("circle outline is wrong");
if (!outlineContains(circle, circle.center)) throw new Error("outlineContains rejected a circle center");
if (outlineContains(circle, { x: circle.center.x + circle.radius + 1, y: circle.center.y })) {
  throw new Error("outlineContains accepted a point outside a circle");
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
if (!outlineContains(square, { x: 5, y: 5 })) throw new Error("outlineContains rejected a point inside a polygon");
if (outlineContains(square, { x: 15, y: 5 })) throw new Error("outlineContains accepted a point outside a polygon");

const lookup = createWorld(SEED, 960, 540);
const freeParticle = lookup.particles.find((particle) => !particle.pinned);
const nearParticle = { x: freeParticle.position.x + 10, y: freeParticle.position.y };
if (nearestGrabbable(lookup, nearParticle) !== freeParticle) {
  throw new Error("nearestGrabbable did not prefer the particle within its radius");
}
const targetBody = lookup.bodies[1];
if (!outlineContains(bodyOutline(targetBody), targetBody.position)) throw new Error("body center is outside its outline");
if (nearestGrabbable(lookup, { x: targetBody.position.x, y: targetBody.position.y }) !== targetBody) {
  throw new Error("nearestGrabbable did not find the body inside its outline");
}
if (nearestGrabbable(lookup, { x: 900, y: 500 }) !== null) {
  throw new Error("nearestGrabbable did not return null on empty space");
}

const dragged = createWorld(SEED, 960, 540);
const draggedBody = dragged.bodies[0];
const startX = draggedBody.position.x;
const point = { x: draggedBody.position.x + 200, y: draggedBody.position.y };
draggedBody.sleeping = true;
recordEvent(dragged, { type: "grab", targetId: draggedBody.id, point });
if (
  dragged.grab === null ||
  dragged.grab.target !== draggedBody ||
  dragged.grab.point.x !== point.x ||
  dragged.grab.point.y !== point.y
) {
  throw new Error("grab event did not set the grab target and point");
}
const constraintCount = dragged.constraints.length;
stepWorld(dragged);
if (draggedBody.sleeping || !(draggedBody.position.x > startX)) {
  throw new Error("grab did not wake and pull its body");
}
if (!(draggedBody.position.x < point.x)) throw new Error("grab placed its body on the point");
if (dragged.constraints.length !== constraintCount) throw new Error("grab entered the constraint list");
const nextPoint = { x: draggedBody.position.x + 300, y: draggedBody.position.y };
recordEvent(dragged, { type: "move", point: nextPoint });
if (dragged.grab === null || dragged.grab.point.x !== nextPoint.x || dragged.grab.point.y !== nextPoint.y) {
  throw new Error("move event did not update the grab point");
}
recordEvent(dragged, { type: "release" });
if (dragged.grab !== null) throw new Error("release event did not clear the grab");
const dragTypes = dragged.recordedEvents.map((event) => event.type).join(",");
if (dragTypes !== "grab,move,release") throw new Error(`drag events were not recorded in order: ${dragTypes}`);
let missingTargetThrew = false;
try {
  applyEvent(dragged, { tick: dragged.tick, type: "grab", targetId: -1, point });
} catch {
  missingTargetThrew = true;
}
if (!missingTargetThrew) throw new Error("a grab event with an unknown target id did not throw");
let moveWithoutGrabThrew = false;
try {
  applyEvent(dragged, { tick: dragged.tick, type: "move", point });
} catch {
  moveWithoutGrabThrew = true;
}
if (!moveWithoutGrabThrew) throw new Error("a move event without an active grab did not throw");
let releaseWithoutGrabThrew = false;
try {
  applyEvent(dragged, { tick: dragged.tick, type: "release" });
} catch {
  releaseWithoutGrabThrew = true;
}
if (!releaseWithoutGrabThrew) throw new Error("a release event without an active grab did not throw");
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
if (Object.keys(KIND_COLORS).length !== 3) {
  throw new Error("kind color table does not cover the pinned particle, free particle and constraint kinds");
}
const colors = [
  ...Object.values(KIND_COLORS),
  ...Object.values(MATERIALS).map((material) => material.color),
  "#232434",
];
if (new Set(colors).size !== colors.length) {
  throw new Error("kind, material and background colors are not pairwise distinct");
}
const outlinePolygon = {
  kind: "polygon",
  points: [
    { x: 4, y: -3 },
    { x: 12, y: 5 },
    { x: -2, y: 8 },
  ],
};
const polygonBounds = outlineBounds(outlinePolygon);
if (
  polygonBounds.minX !== -2 ||
  polygonBounds.maxX !== 12 ||
  polygonBounds.minY !== -3 ||
  polygonBounds.maxY !== 8
) {
  throw new Error("outlineBounds returned wrong polygon bounds");
}
let unknownOutlineThrew = false;
try {
  outlineBounds({ kind: "unknown" });
} catch {
  unknownOutlineThrew = true;
}
if (!unknownOutlineThrew) throw new Error("outlineBounds accepted an unknown outline kind");
const resized = createWorld(SEED, 960, 540);
const resizedBodyCount = resized.bodies.length;
const resizedBodyIds = resized.bodies.map((body) => body.id);
const resizedBodyFields = resized.bodies.map((body) => {
  const fields = { ...body };
  delete fields.position;
  return JSON.stringify(fields);
});
const hadContacts = "contacts" in resized;
const contactsBefore = JSON.stringify(resized.contacts);
const hadCandidatePairs = "candidatePairs" in resized;
const candidatePairsBefore = JSON.stringify(resized.candidatePairs);
resizeWorld(resized, 200, 100);
if (resized.width !== 200 || resized.height !== 100) {
  throw new Error("resizeWorld did not set the world width and height");
}
if (resized.bodies.length !== resizedBodyCount) {
  throw new Error("resizeWorld added or removed a body");
}
for (const [index, body] of resized.bodies.entries()) {
  if (body.id !== resizedBodyIds[index]) throw new Error("resizeWorld changed the body list");
  const bodyBounds = outlineBounds(bodyOutline(body));
  if (
    bodyBounds.minX < -1e-9 ||
    bodyBounds.maxX > 200 + 1e-9 ||
    bodyBounds.minY < -1e-9 ||
    bodyBounds.maxY > 100 + 1e-9
  ) {
    throw new Error(`resized body ${body.id} lies outside the resized world`);
  }
  const fields = { ...body };
  delete fields.position;
  if (JSON.stringify(fields) !== resizedBodyFields[index]) {
    throw new Error(`resizeWorld changed a non-position field of body ${body.id}`);
  }
}
if (("contacts" in resized) !== hadContacts || JSON.stringify(resized.contacts) !== contactsBefore) {
  throw new Error("resizeWorld changed the contacts field");
}
if (
  ("candidatePairs" in resized) !== hadCandidatePairs ||
  JSON.stringify(resized.candidatePairs) !== candidatePairsBefore
) {
  throw new Error("resizeWorld changed the candidatePairs field");
}
console.log("ok");
