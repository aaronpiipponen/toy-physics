// Headless deterministic check for the opening world state, ids, outlines, outline bounds, pointer lookup, drag events, camera actions and mapping, erase lookup, add and erase events, colors, world resize, trail history and pruning, overlay colors and keyboard shortcuts.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, resizeWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, outlineBounds, MATERIALS } from "./js/bodies.js";
import { KIND_COLORS, TRAIL_COLOR, COLLISION_SHAPE_COLOR } from "./js/render.js";
import { recordEvent, applyEvent } from "./js/events.js";
import {
  nearestGrabbable,
  nearestErasable,
  outlineContains,
  applyPointTool,
  toggleGrabAt,
} from "./js/interaction.js";
import { createTrails, recordTrails, pruneTrails, TRAIL_LENGTH } from "./js/trails.js";
import { resolveKeyAction } from "./js/keyboard.js";
import {
  createCamera,
  resetCamera,
  screenToWorld,
  dispatchCameraAction,
  PAN_STEP,
  ZOOM_FACTOR,
  MIN_ZOOM,
  MAX_ZOOM,
} from "./js/camera.js";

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
const camera = createCamera();
if (PAN_STEP !== 60 || ZOOM_FACTOR !== 1.25 || MIN_ZOOM !== 0.5 || MAX_ZOOM !== 4) {
  throw new Error("camera constants do not match their stated values");
}
if (camera.offsetX !== 0 || camera.offsetY !== 0 || camera.zoom !== 1) {
  throw new Error("createCamera did not start at zero offset and zoom 1");
}
const cameraView = { width: 800, height: 600, dpr: 2 };
const cameraCentre = { x: cameraView.width / 2, y: cameraView.height / 2 };
const centreWorld = screenToWorld(camera, cameraCentre);
if (centreWorld.x !== cameraCentre.x || centreWorld.y !== cameraCentre.y) {
  throw new Error("screenToWorld did not map the viewport centre to itself at reset");
}
dispatchCameraAction(camera, "pan-left", cameraView);
if (camera.offsetX !== PAN_STEP || camera.offsetY !== 0) {
  throw new Error("pan-left did not add PAN_STEP to offsetX");
}
dispatchCameraAction(camera, "pan-right", cameraView);
if (camera.offsetX !== 0) throw new Error("pan-right did not subtract PAN_STEP from offsetX");
dispatchCameraAction(camera, "pan-up", cameraView);
if (camera.offsetY !== PAN_STEP || camera.offsetX !== 0) {
  throw new Error("pan-up did not add PAN_STEP to offsetY");
}
dispatchCameraAction(camera, "pan-down", cameraView);
if (camera.offsetY !== 0) throw new Error("pan-down did not subtract PAN_STEP from offsetY");
dispatchCameraAction(camera, "pan-left", cameraView);
const pannedCentre = screenToWorld(camera, cameraCentre);
dispatchCameraAction(camera, "zoom-in", cameraView);
if (camera.zoom !== ZOOM_FACTOR) throw new Error("zoom-in did not scale zoom by ZOOM_FACTOR");
const zoomedCentre = screenToWorld(camera, cameraCentre);
if (zoomedCentre.x !== pannedCentre.x || zoomedCentre.y !== pannedCentre.y) {
  throw new Error("zoom-in did not keep the world point under the viewport centre fixed");
}
dispatchCameraAction(camera, "zoom-out", cameraView);
if (camera.zoom !== 1) throw new Error("zoom-out did not return zoom to 1");
resetCamera(camera);
dispatchCameraAction(camera, "pan-left", cameraView);
dispatchCameraAction(camera, "zoom-in", cameraView);
const mappedWorld = screenToWorld(camera, { x: 650, y: 450 });
if (mappedWorld.x !== 540 || mappedWorld.y !== 420) {
  throw new Error("screenToWorld did not invert the camera offset and zoom");
}
for (let index = 0; index < 8; index += 1) dispatchCameraAction(camera, "zoom-in", cameraView);
if (camera.zoom !== MAX_ZOOM) throw new Error("repeated zoom-in did not clamp at MAX_ZOOM");
for (let index = 0; index < 20; index += 1) dispatchCameraAction(camera, "zoom-out", cameraView);
if (camera.zoom !== MIN_ZOOM) throw new Error("repeated zoom-out did not clamp at MIN_ZOOM");
resetCamera(camera);
if (camera.offsetX !== 0 || camera.offsetY !== 0 || camera.zoom !== 1) {
  throw new Error("resetCamera did not restore zero offset and zoom 1");
}
let cameraActionThrew = false;
try {
  dispatchCameraAction(camera, "spin", cameraView);
} catch (error) {
  cameraActionThrew = error.message.startsWith("unknown camera action");
}
if (!cameraActionThrew) throw new Error("an unknown camera action did not throw");

const eraseLookupWorld = createWorld(SEED, 960, 540);
const erasePinned = eraseLookupWorld.particles.find((particle) => particle.pinned);
if (nearestErasable(eraseLookupWorld, erasePinned.position) !== erasePinned) {
  throw new Error("nearestErasable did not find the pinned particle at its position");
}
if (nearestGrabbable(eraseLookupWorld, erasePinned.position) === erasePinned) {
  throw new Error("nearestGrabbable returned a pinned particle");
}
const eraseLookupBody = eraseLookupWorld.bodies[2];
if (nearestErasable(eraseLookupWorld, eraseLookupBody.position) !== eraseLookupBody) {
  throw new Error("nearestErasable did not find the body inside its outline");
}
if (nearestErasable(eraseLookupWorld, { x: 900, y: 500 }) !== null) {
  throw new Error("nearestErasable did not return null on empty space");
}

const addWorld = createWorld(SEED, 960, 540);
const addPoint = { x: 500, y: 300 };
const addBodiesBefore = addWorld.bodies.length;
const addEvent = recordEvent(addWorld, { type: "addBody", point: addPoint });
const addedBody = addWorld.bodies[addWorld.bodies.length - 1];
if (addWorld.bodies.length !== addBodiesBefore + 1) {
  throw new Error("addBody did not append one body");
}
if (addedBody.position.x !== addPoint.x || addedBody.position.y !== addPoint.y) {
  throw new Error("addBody did not place its body at the event point");
}
if (
  addEvent.tick !== addWorld.tick ||
  addEvent.type !== "addBody" ||
  addEvent.point.x !== addPoint.x ||
  addEvent.point.y !== addPoint.y ||
  addWorld.recordedEvents[addWorld.recordedEvents.length - 1] !== addEvent
) {
  throw new Error("addBody did not record the event with tick, type and point");
}
const addClothWorld = createWorld(SEED, 960, 540);
const addClothPoint = { x: 600, y: 150 };
const addClothParticlesBefore = addClothWorld.particles.length;
const addClothConstraintsBefore = addClothWorld.constraints.length;
recordEvent(addClothWorld, { type: "addCloth", point: addClothPoint });
const firstClothParticle = addClothWorld.particles[addClothParticlesBefore];
if (addClothWorld.particles.length !== addClothParticlesBefore + 24) {
  throw new Error("addCloth did not append 24 particles");
}
if (addClothWorld.constraints.length !== addClothConstraintsBefore + 38) {
  throw new Error("addCloth did not append 38 constraints");
}
if (
  !firstClothParticle.pinned ||
  firstClothParticle.position.x !== addClothPoint.x ||
  firstClothParticle.position.y !== addClothPoint.y
) {
  throw new Error("addCloth did not pin its first particle at the event point");
}
if (
  addClothWorld.recordedEvents.length !== 1 ||
  addClothWorld.recordedEvents[0].tick !== 0 ||
  addClothWorld.recordedEvents[0].type !== "addCloth" ||
  addClothWorld.recordedEvents[0].point.x !== addClothPoint.x ||
  addClothWorld.recordedEvents[0].point.y !== addClothPoint.y
) {
  throw new Error("addCloth did not record the event with tick, type and point");
}
const eraseWorld = createWorld(SEED, 960, 540);
const eraseBody = eraseWorld.bodies[0];
const eraseOtherBody = eraseWorld.bodies[1];
recordEvent(eraseWorld, { type: "grab", targetId: eraseBody.id, point: { x: 700, y: 200 } });
for (const body of eraseWorld.bodies) body.sleeping = true;
const eraseEvent = recordEvent(eraseWorld, { type: "erase", targetId: eraseBody.id });
if (eraseWorld.bodies.includes(eraseBody)) throw new Error("erase did not remove the body");
if (eraseWorld.bodies.length !== 2) throw new Error("erase removed a different number of bodies");
if (eraseWorld.grab !== null) throw new Error("erase did not clear the grab on the erased body");
if (eraseOtherBody.sleeping) throw new Error("erase did not wake a remaining body");
if (!eraseWorld.bodies.every((body) => !body.sleeping)) {
  throw new Error("erase did not wake every remaining body");
}
if (
  eraseEvent.tick !== eraseWorld.tick ||
  eraseEvent.type !== "erase" ||
  eraseEvent.targetId !== eraseBody.id ||
  eraseWorld.recordedEvents[eraseWorld.recordedEvents.length - 1] !== eraseEvent
) {
  throw new Error("erase did not record the event with tick, type and targetId");
}
const eraseParticleWorld = createWorld(SEED, 960, 540);
const eraseParticle = eraseParticleWorld.particles.find((particle) => !particle.pinned);
const eraseWakeBody = eraseParticleWorld.bodies[0];
if (
  !eraseParticleWorld.constraints.some(
    (constraint) => constraint.a === eraseParticle || constraint.b === eraseParticle,
  )
) {
  throw new Error("erase test particle has no constraint to remove");
}
recordEvent(eraseParticleWorld, {
  type: "grab",
  targetId: eraseParticle.id,
  point: { x: eraseParticle.position.x + 40, y: eraseParticle.position.y },
});
for (const body of eraseParticleWorld.bodies) body.sleeping = true;
recordEvent(eraseParticleWorld, { type: "erase", targetId: eraseParticle.id });
if (eraseParticleWorld.particles.includes(eraseParticle)) {
  throw new Error("erase did not remove the particle");
}
if (
  eraseParticleWorld.constraints.some(
    (constraint) => constraint.a === eraseParticle || constraint.b === eraseParticle,
  )
) {
  throw new Error("erase did not remove every constraint naming the particle");
}
if (eraseParticleWorld.grab !== null) throw new Error("erase did not clear the grab on the particle");
if (eraseWakeBody.sleeping || !eraseParticleWorld.bodies.every((body) => !body.sleeping)) {
  throw new Error("erase of a particle did not wake every remaining body");
}
stepWorld(eraseParticleWorld);
if (eraseParticleWorld.tick !== 1) throw new Error("stepWorld did not advance the world after erase");
let eraseMissingThrew = false;
try {
  applyEvent(eraseWorld, { tick: eraseWorld.tick, type: "erase", targetId: -1 });
} catch {
  eraseMissingThrew = true;
}
if (!eraseMissingThrew) throw new Error("an erase event with an unknown target id did not throw");
const overlayPalette = [
  TRAIL_COLOR,
  COLLISION_SHAPE_COLOR,
  KIND_COLORS.constraint,
  KIND_COLORS.freeParticle,
  KIND_COLORS.pinnedParticle,
  MATERIALS.default.color,
  "#232434",
  "#a3a4b8",
  "#a98ae0",
];
if (TRAIL_COLOR !== "#8c90b8") throw new Error("TRAIL_COLOR does not match its stated value");
if (COLLISION_SHAPE_COLOR !== "#ff4d6d") {
  throw new Error("COLLISION_SHAPE_COLOR does not match its stated value");
}
if (new Set(overlayPalette).size !== overlayPalette.length) {
  throw new Error("overlay and scene colors are not pairwise distinct");
}

if (TRAIL_LENGTH !== 48) throw new Error("TRAIL_LENGTH does not match its stated value");
const trailWorld = createWorld(SEED, 960, 540);
const trailStore = createTrails();
const trailBody = trailWorld.bodies[0];
const trailParticle = trailWorld.particles[0];
recordTrails(trailStore, trailWorld);
const trailBodyTrail = trailStore.get(trailBody.id);
const trailParticleTrail = trailStore.get(trailParticle.id);
if (
  trailBodyTrail === undefined ||
  trailBodyTrail.length !== 1 ||
  trailBodyTrail[0].x !== trailBody.position.x ||
  trailBodyTrail[0].y !== trailBody.position.y
) {
  throw new Error("recordTrails did not start the body trail at its current position");
}
if (
  trailParticleTrail === undefined ||
  trailParticleTrail.length !== 1 ||
  trailParticleTrail[0].x !== trailParticle.position.x ||
  trailParticleTrail[0].y !== trailParticle.position.y
) {
  throw new Error("recordTrails did not start the particle trail at its current position");
}
for (let index = 0; index < TRAIL_LENGTH + 5; index += 1) {
  stepWorld(trailWorld);
  recordTrails(trailStore, trailWorld);
}
for (const positions of trailStore.values()) {
  if (positions.length !== TRAIL_LENGTH) {
    throw new Error("recordTrails did not cap a trail at TRAIL_LENGTH positions");
  }
}
if (
  trailBodyTrail.length !== TRAIL_LENGTH ||
  trailBodyTrail[TRAIL_LENGTH - 1].x !== trailBody.position.x ||
  trailBodyTrail[TRAIL_LENGTH - 1].y !== trailBody.position.y
) {
  throw new Error("the body trail did not end at the body's current position");
}
if (
  trailParticleTrail.length !== TRAIL_LENGTH ||
  trailParticleTrail[TRAIL_LENGTH - 1].x !== trailParticle.position.x ||
  trailParticleTrail[TRAIL_LENGTH - 1].y !== trailParticle.position.y
) {
  throw new Error("the particle trail did not end at the particle's current position");
}
recordEvent(trailWorld, { type: "erase", targetId: trailBody.id });
recordTrails(trailStore, trailWorld);
const trailDroppedBody = trailStore.has(trailBody.id);
if (trailDroppedBody) throw new Error("recordTrails kept the trail of an erased body");
if (!trailStore.has(trailParticle.id)) {
  throw new Error("recordTrails dropped the trail of a remaining particle");
}

const trailPruneWorld = createWorld(SEED, 960, 540);
const trailPruneStore = createTrails();
const trailPruneBody = trailPruneWorld.bodies[0];
const trailPruneParticle = trailPruneWorld.particles[0];
recordTrails(trailPruneStore, trailPruneWorld);
stepWorld(trailPruneWorld);
recordTrails(trailPruneStore, trailPruneWorld);
const trailPruneParticlePositions = trailPruneStore
  .get(trailPruneParticle.id)
  .map((position) => ({ x: position.x, y: position.y }));
const trailPruneParticleLength = trailPruneParticlePositions.length;
const trailPruneTick = trailPruneWorld.tick;
recordEvent(trailPruneWorld, { type: "erase", targetId: trailPruneBody.id });
pruneTrails(trailPruneStore, trailPruneWorld);
if (trailPruneStore.has(trailPruneBody.id)) {
  throw new Error("pruneTrails kept the trail of an erased body");
}
const trailPruneParticleTrail = trailPruneStore.get(trailPruneParticle.id);
if (
  trailPruneParticleTrail === undefined ||
  trailPruneParticleTrail.length !== trailPruneParticleLength ||
  trailPruneParticleTrail.some(
    (position, index) =>
      position.x !== trailPruneParticlePositions[index].x ||
      position.y !== trailPruneParticlePositions[index].y
  )
) {
  throw new Error("pruneTrails changed the trail of a remaining particle");
}
if (trailPruneWorld.tick !== trailPruneTick) {
  throw new Error("pruneTrails advanced the world tick");
}

const keyboardCases = [
  [" ", "togglePause"],
  [".", "step"],
  ["r", "reset"],
  ["g", "grab"],
  ["b", "addBody"],
  ["c", "addCloth"],
  ["e", "erase"],
  ["R", "reset"],
];
for (const keyboardCase of keyboardCases) {
  if (resolveKeyAction({ key: keyboardCase[0] }) !== keyboardCase[1]) {
    throw new Error(`resolveKeyAction did not map key ${JSON.stringify(keyboardCase[0])}`);
  }
}
const keyboardIgnoredCases = [
  { key: "x" },
  { key: "r", repeat: true },
  { key: "r", ctrlKey: true },
  { key: "r", metaKey: true },
  { key: "r", altKey: true },
  { key: "r", target: { tagName: "INPUT" } },
  { key: "r", target: { tagName: "TEXTAREA" } },
  { key: "r", target: { tagName: "SELECT" } },
  { key: "r", target: { isContentEditable: true } },
];
for (const keyboardCase of keyboardIgnoredCases) {
  if (resolveKeyAction(keyboardCase) !== null) {
    throw new Error(`resolveKeyAction did not ignore ${JSON.stringify(keyboardCase)}`);
  }
}

const keyboardActionWorld = createWorld(SEED, 960, 540);
const keyboardActionBody = keyboardActionWorld.bodies[2];
toggleGrabAt(keyboardActionWorld, keyboardActionBody.position);
if (
  keyboardActionWorld.grab === null ||
  keyboardActionWorld.grab.target !== keyboardActionBody ||
  keyboardActionWorld.recordedEvents[keyboardActionWorld.recordedEvents.length - 1].type !== "grab" ||
  keyboardActionWorld.recordedEvents[keyboardActionWorld.recordedEvents.length - 1].targetId !==
    keyboardActionBody.id
) {
  throw new Error("toggleGrabAt did not record a grab on the body at the point");
}
toggleGrabAt(keyboardActionWorld, keyboardActionBody.position);
if (keyboardActionWorld.grab !== null) throw new Error("toggleGrabAt did not release the active grab");
if (
  keyboardActionWorld.recordedEvents
    .slice(-2)
    .map((event) => event.type)
    .join(",") !== "grab,release"
) {
  throw new Error("toggleGrabAt did not record grab then release");
}
const keyboardPointWorld = createWorld(SEED, 960, 540);
const keyboardToolPoint = { x: 500, y: 300 };
const keyboardBodyCount = keyboardPointWorld.bodies.length;
applyPointTool(keyboardPointWorld, keyboardToolPoint, "addBody");
const keyboardToolBody = keyboardPointWorld.bodies[keyboardPointWorld.bodies.length - 1];
if (
  keyboardPointWorld.bodies.length !== keyboardBodyCount + 1 ||
  keyboardToolBody.position.x !== keyboardToolPoint.x ||
  keyboardToolBody.position.y !== keyboardToolPoint.y ||
  keyboardPointWorld.recordedEvents[keyboardPointWorld.recordedEvents.length - 1].type !== "addBody"
) {
  throw new Error("applyPointTool did not record and apply addBody at the point");
}
applyPointTool(keyboardPointWorld, keyboardToolPoint, "erase");
if (
  keyboardPointWorld.bodies.includes(keyboardToolBody) ||
  keyboardPointWorld.bodies.length !== keyboardBodyCount ||
  keyboardPointWorld.recordedEvents[keyboardPointWorld.recordedEvents.length - 1].type !== "erase"
) {
  throw new Error("applyPointTool did not record and apply erase at the point");
}
let keyboardUnknownThrew = false;
try {
  applyPointTool(keyboardPointWorld, { x: 10, y: 10 }, "drag");
} catch (error) {
  keyboardUnknownThrew = error.message.startsWith("unknown point tool:");
}
if (!keyboardUnknownThrew) throw new Error("an unknown point tool did not throw");
console.log("ok");
