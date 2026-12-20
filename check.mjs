// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, tool events, grabbable and erase lookups, the camera, resizing and drawing colors.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, resizeWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import {
  outlineContains,
  nearestGrabbable,
  nearestEraseTarget,
  GRAB_RADIUS,
  ADD_BODY_RADIUS,
  ADD_CLOTH_COLUMNS,
  ADD_CLOTH_ROWS,
  ADD_CLOTH_SPACING,
} from "./js/interaction.js";
import { createCamera, screenToWorld, panCamera, zoomCamera, PAN_STEP, ZOOM_FACTOR } from "./js/camera.js";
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

const addedWorld = createWorld(SEED, 960, 540);
const bodyCountBefore = addedWorld.bodies.length;
const knownIds = new Set([...addedWorld.particles, ...addedWorld.bodies].map((item) => item.id));
const addPoint = { x: 240, y: 180 };
recordEvent(addedWorld, { type: "addBody", point: addPoint, radius: ADD_BODY_RADIUS });
if (addedWorld.bodies.length !== bodyCountBefore + 1) throw new Error("addBody event did not add one body");
const addedBody = addedWorld.bodies[addedWorld.bodies.length - 1];
if (addedBody.position.x !== addPoint.x || addedBody.position.y !== addPoint.y) {
  throw new Error("addBody event did not place the body at the point");
}
if (addedBody.radius !== ADD_BODY_RADIUS) throw new Error("addBody event did not use the event radius");
if (knownIds.has(addedBody.id)) throw new Error("addBody event reused an existing id");

const clothWorld = createWorld(SEED, 960, 540);
const particlesBefore = clothWorld.particles.length;
const constraintsBefore = clothWorld.constraints.length;
const clothOrigin = { x: 300, y: 140 };
recordEvent(clothWorld, {
  type: "addCloth",
  origin: clothOrigin,
  columns: ADD_CLOTH_COLUMNS,
  rows: ADD_CLOTH_ROWS,
  spacing: ADD_CLOTH_SPACING,
});
if (clothWorld.particles.length - particlesBefore !== ADD_CLOTH_COLUMNS * ADD_CLOTH_ROWS) {
  throw new Error("addCloth event did not add columns * rows particles");
}
const addedGrid = clothWorld.particles.slice(particlesBefore);
for (let row = 0; row < ADD_CLOTH_ROWS; row += 1) {
  for (let column = 0; column < ADD_CLOTH_COLUMNS; column += 1) {
    const particle = addedGrid[row * ADD_CLOTH_COLUMNS + column];
    const expectedX = clothOrigin.x + column * ADD_CLOTH_SPACING;
    const expectedY = clothOrigin.y + row * ADD_CLOTH_SPACING;
    if (particle.position.x !== expectedX || particle.position.y !== expectedY) {
      throw new Error("addCloth event placed a particle off the grid at the origin");
    }
    if (particle.pinned !== (row === 0)) {
      throw new Error("addCloth event did not pin the top row only");
    }
  }
}
const expectedAddedConstraints =
  ADD_CLOTH_ROWS * (ADD_CLOTH_COLUMNS - 1) + (ADD_CLOTH_ROWS - 1) * ADD_CLOTH_COLUMNS;
if (clothWorld.constraints.length - constraintsBefore !== expectedAddedConstraints) {
  throw new Error("addCloth event did not add the grid constraints");
}

const eraseWorld = createWorld(SEED, 960, 540);
const erasedBody = eraseWorld.bodies[0];
const sleepingBody = eraseWorld.bodies[1];
sleepingBody.sleeping = true;
recordEvent(eraseWorld, { type: "grab", targetId: sleepingBody.id, point: { ...sleepingBody.position } });
recordEvent(eraseWorld, { type: "erase", targetId: erasedBody.id });
if (eraseWorld.bodies.includes(erasedBody)) throw new Error("erase event did not remove the body");
if (sleepingBody.sleeping) throw new Error("erase event did not wake every body");
if (eraseWorld.grab === null || eraseWorld.grab.target !== sleepingBody) {
  throw new Error("erase event cleared the grab on another item");
}
recordEvent(eraseWorld, { type: "erase", targetId: sleepingBody.id });
if (eraseWorld.grab !== null) throw new Error("erase event did not clear the grab on the erased item");

const particleEraseWorld = createWorld(SEED, 960, 540);
const erasedParticle = particleEraseWorld.particles.find((particle) =>
  particleEraseWorld.constraints.some((constraint) => constraint.a === particle || constraint.b === particle),
);
if (erasedParticle === undefined) throw new Error("no constrained particle exists to erase");
const connectedBefore = particleEraseWorld.constraints.filter(
  (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
).length;
const particleConstraintsBefore = particleEraseWorld.constraints.length;
recordEvent(particleEraseWorld, { type: "erase", targetId: erasedParticle.id });
if (particleEraseWorld.particles.includes(erasedParticle)) {
  throw new Error("erase event did not remove the particle");
}
if (
  particleEraseWorld.constraints.some(
    (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
  )
) {
  throw new Error("erase event left a constraint attached to the removed particle");
}
if (particleEraseWorld.constraints.length !== particleConstraintsBefore - connectedBefore) {
  throw new Error("erase event removed constraints not attached to the erased particle");
}
let eraseMissingThrew = false;
try {
  applyEvent(eraseWorld, { tick: 0, type: "erase", targetId: -1 });
} catch {
  eraseMissingThrew = true;
}
if (!eraseMissingThrew) throw new Error("erase with an unknown id did not throw");

const eraseLookupWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 100, y: 160 }, pinned: false },
  ],
  bodies: [{ id: 3, kind: "circle", position: { x: 100, y: 100 }, radius: 30 }],
};
const pinnedTarget = nearestEraseTarget(eraseLookupWorld, { x: 100, y: 102 });
if (pinnedTarget === null || pinnedTarget.id !== 1) {
  throw new Error("nearestEraseTarget did not find the pinned particle");
}
const bodyFallback = nearestEraseTarget(eraseLookupWorld, { x: 125, y: 100 });
if (bodyFallback === null || bodyFallback.id !== 3) {
  throw new Error("nearestEraseTarget did not fall through to the body under the point");
}
if (nearestEraseTarget(eraseLookupWorld, { x: 500, y: 500 }) !== null) {
  throw new Error("nearestEraseTarget did not return null on empty space");
}

const camera = createCamera();
if (camera.x !== 0 || camera.y !== 0 || camera.zoom !== 1) {
  throw new Error("createCamera did not return the identity camera");
}
const worldAtScreen = screenToWorld(camera, { x: 120, y: 45 });
if (worldAtScreen.x !== 120 || worldAtScreen.y !== 45) {
  throw new Error("screenToWorld did not map screen coordinates at zoom 1");
}
const fixedScreen = { x: 300, y: 200 };
const worldBeforePan = screenToWorld(camera, fixedScreen);
panCamera(camera, PAN_STEP, 0);
if (camera.x !== PAN_STEP || camera.y !== 0) {
  throw new Error("panCamera did not move the camera origin by the pixel step at zoom 1");
}
const worldAfterPan = screenToWorld(camera, fixedScreen);
if (worldAfterPan.x - worldBeforePan.x !== PAN_STEP) {
  throw new Error("panCamera did not shift the world point at a fixed screen point by the pixel step");
}
const zoomAnchor = { x: 400, y: 250 };
const worldBeforeZoom = screenToWorld(camera, zoomAnchor);
const zoomBefore = camera.zoom;
zoomCamera(camera, ZOOM_FACTOR, zoomAnchor);
if (camera.zoom !== zoomBefore * ZOOM_FACTOR) {
  throw new Error("zoomCamera did not multiply the zoom by the zoom factor");
}
const worldAfterZoom = screenToWorld(camera, zoomAnchor);
if (
  Math.abs(worldAfterZoom.x - worldBeforeZoom.x) > 1e-9 ||
  Math.abs(worldAfterZoom.y - worldBeforeZoom.y) > 1e-9
) {
  throw new Error("zoomCamera did not keep the anchor world point fixed");
}

const resizeCheckWorld = createWorld(SEED, 960, 540);
const resizedBody = resizeCheckWorld.bodies[0];
const stableBody = resizeCheckWorld.bodies[1];
const originalRadius = resizedBody.radius;
const stablePosition = { ...stableBody.position };
resizedBody.position.x = 940;
resizedBody.position.y = 530;
resizeWorld(resizeCheckWorld, 400, 300);
if (resizeCheckWorld.width !== 400 || resizeCheckWorld.height !== 300) {
  throw new Error("resizeWorld did not set the new bounds");
}
if (resizedBody.radius !== originalRadius) throw new Error("resizeWorld scaled the body radius");
if (resizedBody.position.x > 400 - originalRadius || resizedBody.position.x < originalRadius) {
  throw new Error("resizeWorld did not clamp the body inside the new width");
}
if (resizedBody.position.y > 300 - originalRadius) {
  throw new Error("resizeWorld did not clamp the body above the new floor");
}
if (stableBody.position.x !== stablePosition.x || stableBody.position.y !== stablePosition.y) {
  throw new Error("resizeWorld scaled a body's position");
}
console.log("ok");
