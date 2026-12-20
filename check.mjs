// Headless deterministic check for the opening world state, ids, outlines, grab pull, recorded drag and tool events, grabbable and erasable lookup, camera pan and zoom mapping, resize fit and kind colors.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, makeFallingCircle, MATERIALS, fitBodiesInWorld } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { nearestGrabbable, outlineContains, nearestErasable } from "./js/interaction.js";
import { KIND_COLORS } from "./js/render.js";
import { createCamera, panCamera, zoomCamera, screenToWorld, CAMERA_PAN_STEP, CAMERA_ZOOM_FACTOR, CAMERA_MIN_ZOOM, CAMERA_MAX_ZOOM } from "./js/camera.js";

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

const outlineSquare = {
  kind: "polygon",
  points: [
    { x: 10, y: 10 },
    { x: 30, y: 10 },
    { x: 30, y: 30 },
    { x: 10, y: 30 },
  ],
};
if (!outlineContains(outlineSquare, { x: 20, y: 20 })) throw new Error("polygon outline does not contain an interior point");
if (outlineContains(outlineSquare, { x: 40, y: 20 })) throw new Error("polygon outline contains an outside point");

const lookup = { nextId: 0, particles: [], bodies: [] };
const freeParticle = { id: 100, position: { x: 300, y: 300 }, previous: { x: 300, y: 300 }, pinned: false };
const pinnedParticle = { id: 101, position: { x: 400, y: 400 }, previous: { x: 400, y: 400 }, pinned: true };
lookup.particles.push(freeParticle, pinnedParticle);
const nearBody = makeFallingCircle(lookup, { x: 50, y: 50 }, 10);
makeFallingCircle(lookup, { x: 300, y: 300 }, 20);
if (nearestGrabbable(lookup, { x: 300, y: 300 }) !== freeParticle) {
  throw new Error("nearest grabbable did not prefer a free particle over a containing body");
}
if (nearestGrabbable(lookup, { x: 50, y: 55 }) !== nearBody) {
  throw new Error("nearest grabbable did not fall back to a body outline");
}
if (nearestGrabbable(lookup, { x: 900, y: 900 }) !== null) {
  throw new Error("nearest grabbable returned a target for an empty point");
}
if (nearestGrabbable(lookup, { x: 400, y: 400 }) !== null) {
  throw new Error("nearest grabbable returned a pinned particle");
}

const dragged = createWorld(SEED, 960, 540);
const draggedBody = dragged.bodies[0];
draggedBody.sleeping = true;
const startPoint = { x: draggedBody.position.x + 120, y: draggedBody.position.y };
recordEvent(dragged, { type: "grab", targetId: draggedBody.id, point: startPoint });
if (dragged.grab === null || dragged.grab.target !== draggedBody || dragged.grab.point !== startPoint) {
  throw new Error("grab event did not set the grab target and point");
}
const startGap = Math.hypot(draggedBody.position.x - startPoint.x, draggedBody.position.y - startPoint.y);
stepWorld(dragged);
const afterGap = Math.hypot(draggedBody.position.x - startPoint.x, draggedBody.position.y - startPoint.y);
if (draggedBody.sleeping) throw new Error("grab event did not wake the body");
if (!(afterGap < startGap)) throw new Error("grab pull did not move the body toward the point");
if (draggedBody.position.x === startPoint.x && draggedBody.position.y === startPoint.y) {
  throw new Error("grab placed the body on the point");
}
const movedPoint = { x: draggedBody.position.x - 50, y: draggedBody.position.y + 30 };
recordEvent(dragged, { type: "move", point: movedPoint });
if (dragged.grab.point !== movedPoint) throw new Error("move event did not update the grab point");
recordEvent(dragged, { type: "release" });
if (dragged.grab !== null) throw new Error("release event did not clear the grab");

const colors = [
  ...Object.values(KIND_COLORS),
  ...Object.values(MATERIALS).map((material) => material.color),
  "#232434",
];
if (new Set(colors).size !== colors.length) {
  throw new Error("kind, material and background colors are not pairwise distinct");
}

const toolsWorld = createWorld(SEED, 960, 540);
recordEvent(toolsWorld, { type: "addBody", point: { x: 500, y: 100 } });
const toolBody = toolsWorld.bodies[toolsWorld.bodies.length - 1];
if (!toolsWorld.bodies.includes(toolBody)) throw new Error("addBody event did not add a body");
if (
  toolBody.kind !== "circle" ||
  toolBody.position.x !== 500 ||
  toolBody.position.y !== 100 ||
  toolBody.radius !== 16 ||
  toolBody.material !== "default"
) {
  throw new Error("addBody event did not add a default-material circle at the event point");
}
const toolClothBefore = toolsWorld.particles.length;
recordEvent(toolsWorld, { type: "addCloth", point: { x: 120, y: 140 } });
if (toolsWorld.particles.length !== toolClothBefore + 12) {
  throw new Error("addCloth event did not add 12 particles");
}
if (
  toolsWorld.particles[toolClothBefore].position.x !== 120 ||
  toolsWorld.particles[toolClothBefore].position.y !== 140 ||
  !toolsWorld.particles[toolClothBefore].pinned
) {
  throw new Error("addCloth event did not place a pinned particle at the event point");
}
if (toolsWorld.particles[toolClothBefore + 3].position.x !== 180) {
  throw new Error("addCloth event did not place the fourth column at its spacing");
}
if (
  toolsWorld.particles[toolClothBefore + 4].position.x !== 120 ||
  toolsWorld.particles[toolClothBefore + 4].position.y !== 160
) {
  throw new Error("addCloth event did not place the next row at its spacing");
}
const erasedParticle = toolsWorld.particles[toolClothBefore];
if (
  !toolsWorld.constraints.some(
    (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
  )
) {
  throw new Error("added cloth particle has no constraint");
}
toolsWorld.grab = { target: erasedParticle, point: { x: 0, y: 0 } };
for (const body of toolsWorld.bodies) body.sleeping = true;
recordEvent(toolsWorld, { type: "erase", targetId: erasedParticle.id });
if (toolsWorld.particles.includes(erasedParticle)) {
  throw new Error("erase event did not remove the erased particle");
}
if (
  toolsWorld.constraints.some(
    (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
  )
) {
  throw new Error("erase event left a constraint referencing the erased particle");
}
if (toolsWorld.grab !== null) throw new Error("erase event did not clear the grab on the erased particle");
if (toolsWorld.bodies.some((body) => body.sleeping)) {
  throw new Error("erase event did not wake every body");
}
toolsWorld.bodies[0].sleeping = true;
toolsWorld.grab = { target: toolBody, point: { x: 0, y: 0 } };
recordEvent(toolsWorld, { type: "erase", targetId: toolBody.id });
if (toolsWorld.bodies.includes(toolBody)) {
  throw new Error("erase event did not remove the erased body");
}
if (toolsWorld.grab !== null) throw new Error("erase event did not clear the grab on the erased body");
if (toolsWorld.bodies.some((body) => body.sleeping)) {
  throw new Error("erase event did not wake every remaining body");
}

if (nearestErasable(lookup, { x: 400, y: 400 }) !== pinnedParticle) {
  throw new Error("nearest erasable did not find a pinned particle");
}
if (nearestErasable(lookup, { x: 300, y: 300 }) !== freeParticle) {
  throw new Error("nearest erasable did not find a free particle");
}
if (nearestErasable(lookup, { x: 50, y: 55 }) !== nearBody) {
  throw new Error("nearest erasable did not fall back to a body outline");
}
if (nearestErasable(lookup, { x: 900, y: 900 }) !== null) {
  throw new Error("nearest erasable returned a target for an empty point");
}

const cameraState = createCamera(960, 540);
if (cameraState.center.x !== 480 || cameraState.center.y !== 270 || cameraState.zoom !== 1) {
  throw new Error("camera did not start centered at zoom 1");
}
panCamera(cameraState, "right");
if (cameraState.center.x !== 480 + CAMERA_PAN_STEP) {
  throw new Error("pan right did not move the camera center");
}
panCamera(cameraState, "down");
if (cameraState.center.y !== 270 + CAMERA_PAN_STEP) {
  throw new Error("pan down did not move the camera center");
}
zoomCamera(cameraState, "in");
if (cameraState.zoom !== CAMERA_ZOOM_FACTOR) throw new Error("zoom in did not apply the zoom factor");
const cameraCenter = screenToWorld({ x: 480, y: 270 }, cameraState, 960, 540);
if (cameraCenter.x !== cameraState.center.x || cameraCenter.y !== cameraState.center.y) {
  throw new Error("screenToWorld did not map the view center to the camera center");
}
panCamera(cameraState, "right");
if (cameraState.center.x !== 480 + CAMERA_PAN_STEP + CAMERA_PAN_STEP / CAMERA_ZOOM_FACTOR) {
  throw new Error("pan step did not divide by the zoom");
}
zoomCamera(cameraState, "out");
if (cameraState.zoom !== 1) throw new Error("zoom out did not restore zoom 1");
for (let step = 0; step < 20; step += 1) zoomCamera(cameraState, "out");
if (cameraState.zoom !== CAMERA_MIN_ZOOM) throw new Error("zoom did not clamp to the minimum zoom");
for (let step = 0; step < 20; step += 1) zoomCamera(cameraState, "in");
if (cameraState.zoom !== CAMERA_MAX_ZOOM) throw new Error("zoom did not clamp to the maximum zoom");

const fitWorld = createWorld(SEED, 960, 540);
fitWorld.width = 400;
fitWorld.height = 300;
fitWorld.bodies[0].position.x = 1000;
fitWorld.bodies[0].position.y = 600;
fitWorld.bodies[1].position.x = 100;
fitWorld.bodies[1].position.y = 100;
fitWorld.bodies[1].velocity.x = 7;
fitBodiesInWorld(fitWorld);
for (const body of fitWorld.bodies) {
  if (
    body.position.x < body.radius ||
    body.position.x > fitWorld.width - body.radius ||
    body.position.y < body.radius ||
    body.position.y > fitWorld.height - body.radius
  ) {
    throw new Error("fitBodiesInWorld left a body outside the world bounds");
  }
}
if (
  fitWorld.bodies[1].position.x !== 100 ||
  fitWorld.bodies[1].position.y !== 100 ||
  fitWorld.bodies[1].velocity.x !== 7
) {
  throw new Error("fitBodiesInWorld moved a body already inside or changed its velocity");
}

console.log("ok");
