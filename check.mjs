// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, pointer hit tests, tools, camera math, resize bounds, trails and display colors.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, resizeWorld } from "./js/world.js";
import { makeClothPatch } from "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { outlineContains, nearestGrabbable, nearestErasable } from "./js/interaction.js";
import { PAN_STEP, createCamera, panCamera, zoomCamera, viewCenter } from "./js/camera.js";
import { KIND_COLORS } from "./js/render.js";
import { TRAIL_LENGTH, trailFor } from "./js/trails.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const pinnedOpening = first.particles.filter((particle) => particle.pinned);
if (pinnedOpening.length !== 1 || pinnedOpening[0].id !== 0) {
  throw new Error("opening cloth anchor is not the single pinned particle with id 0");
}
if (pinnedOpening[0].position.x !== 120 || pinnedOpening[0].position.y !== 60) {
  throw new Error("opening cloth anchor is not at { x: 120, y: 60 }");
}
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
} catch {
  unknownThrew = true;
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");

const circleOutline = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
if (!outlineContains(circleOutline, { x: 6, y: 0 })) throw new Error("circle outline does not contain an inside point");
if (outlineContains(circleOutline, { x: 11, y: 0 })) throw new Error("circle outline contains an outside point");
const square = {
  kind: "polygon",
  points: [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ],
};
if (!outlineContains(square, { x: 5, y: 5 })) throw new Error("polygon outline does not contain an inside point");
if (outlineContains(square, { x: 15, y: 5 })) throw new Error("polygon outline contains an outside point");
let unknownOutlineThrew = false;
try {
  outlineContains({ kind: "triangle" }, { x: 0, y: 0 });
} catch {
  unknownOutlineThrew = true;
}
if (!unknownOutlineThrew) throw new Error("an unknown outline kind did not throw");

const hitScene = {
  particles: [
    { id: 1, position: { x: 0, y: 0 }, pinned: true },
    { id: 2, position: { x: 10, y: 0 }, pinned: false },
    { id: 3, position: { x: 20, y: 0 }, pinned: false },
  ],
  bodies: [{ id: 4, kind: "circle", position: { x: 0, y: 0 }, radius: 50 }],
};
const nearest = nearestGrabbable(hitScene, { x: 1, y: 0 });
if (nearest === null || nearest.id !== 2) {
  throw new Error("nearestGrabbable did not prefer the nearest unpinned particle within its radius");
}
const bodyScene = {
  particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: false }],
  bodies: [{ id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 20 }],
};
const insideBody = nearestGrabbable(bodyScene, { x: 105, y: 100 });
if (insideBody === null || insideBody.id !== 4) throw new Error("nearestGrabbable did not find a body inside its outline");
if (nearestGrabbable(bodyScene, { x: 200, y: 200 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");
if (nearestGrabbable(bodyScene, { x: 24, y: 0 })?.id !== 1) throw new Error("nearestGrabbable missed a particle at the 24 pixel radius");
if (nearestGrabbable(bodyScene, { x: 25, y: 0 }) !== null) throw new Error("nearestGrabbable grabbed a particle outside the 24 pixel radius");
const overlapBodies = {
  particles: [],
  bodies: [
    { id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 30 },
    { id: 5, kind: "circle", position: { x: 110, y: 100 }, radius: 30 },
  ],
};
const rankedBody = nearestGrabbable(overlapBodies, { x: 118, y: 100 });
if (rankedBody === null || rankedBody.id !== 5) {
  throw new Error("nearestGrabbable did not rank overlapping bodies by outline-center distance");
}

const dragWorld = createWorld(SEED, 960, 540);
const draggedBody = dragWorld.bodies[0];
draggedBody.sleeping = true;
const startX = draggedBody.position.x;
const grabPoint = { x: startX + 200, y: draggedBody.position.y };
recordEvent(dragWorld, { type: "grab", targetId: draggedBody.id, point: grabPoint });
if (dragWorld.grab === null || dragWorld.grab.target !== draggedBody) {
  throw new Error("grab event did not target the body by id");
}
if (dragWorld.grab.point.x !== grabPoint.x || dragWorld.grab.point.y !== grabPoint.y) {
  throw new Error("grab event did not keep the grab point");
}
stepWorld(dragWorld);
if (draggedBody.sleeping) throw new Error("grab event did not wake the body");
if (!(draggedBody.position.x > startX)) throw new Error("grab pull did not move the body toward the point");
if (!(draggedBody.position.x < grabPoint.x)) throw new Error("grab pull placed the body on the point");
const movedPoint = { x: startX + 260, y: draggedBody.position.y };
recordEvent(dragWorld, { type: "move", point: movedPoint });
if (dragWorld.grab === null || dragWorld.grab.point.x !== movedPoint.x || dragWorld.grab.point.y !== movedPoint.y) {
  throw new Error("move event did not update the grab point");
}
recordEvent(dragWorld, { type: "release" });
if (dragWorld.grab !== null) throw new Error("release event did not clear the grab");
const recordedTypes = dragWorld.recordedEvents.map((event) => event.type);
if (recordedTypes.join(",") !== "grab,move,release") throw new Error("drag events were not recorded in order");
let missingTargetThrew = false;
try {
  applyEvent(dragWorld, { tick: dragWorld.tick, type: "grab", targetId: 99999, point: { x: 0, y: 0 } });
} catch {
  missingTargetThrew = true;
}
if (!missingTargetThrew) throw new Error("a grab event with an unknown target id did not throw");
for (const type of ["move", "release"]) {
  let inactiveThrew = false;
  try {
    applyEvent(dragWorld, { tick: dragWorld.tick, type, point: { x: 0, y: 0 } });
  } catch {
    inactiveThrew = true;
  }
  if (!inactiveThrew) throw new Error(`${type} event without an active grab did not throw`);
}

const styleSource = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const backgroundMatch = styleSource.match(/body\s*\{[^}]*\bbackground:\s*(#[0-9a-fA-F]{6})/);
if (backgroundMatch === null) throw new Error("the page background color is missing from style.css");
for (const kind of ["pinnedParticle", "freeParticle", "constraint"]) {
  if (!(kind in KIND_COLORS)) throw new Error(`missing kind color for ${kind}`);
}
const palette = [
  ["background", backgroundMatch[1].toLowerCase()],
  ...Object.entries(KIND_COLORS).map(([name, color]) => [`kind ${name}`, color.toLowerCase()]),
  ...Object.entries(MATERIALS).map(([name, material]) => [`material ${name}`, material.color.toLowerCase()]),
];
const seenColors = new Map();
for (const [name, color] of palette) {
  if (seenColors.has(color)) throw new Error(`${name} shares color ${color} with ${seenColors.get(color)}`);
  seenColors.set(color, name);
}
const addBodyWorld = createWorld(SEED, 960, 540);
const addBodyCount = addBodyWorld.bodies.length;
const addBodyPoint = { x: 300, y: 200 };
recordEvent(addBodyWorld, { type: "addBody", point: addBodyPoint });
const addedBody = addBodyWorld.bodies[addBodyWorld.bodies.length - 1];
if (addBodyWorld.bodies.length !== addBodyCount + 1) throw new Error("addBody event did not add one body");
if (addedBody.position.x !== addBodyPoint.x || addedBody.position.y !== addBodyPoint.y) {
  throw new Error("addBody event did not place the body at the event point");
}
if (addedBody.radius !== 16 || addedBody.material !== "default") {
  throw new Error("addBody event did not create a radius 16 default-material body");
}
const addBodyRecorded = addBodyWorld.recordedEvents[addBodyWorld.recordedEvents.length - 1];
if (addBodyRecorded.type !== "addBody" || addBodyRecorded.tick !== 0) {
  throw new Error("addBody event was not stamped and recorded");
}

const addClothWorld = createWorld(SEED, 960, 540);
const clothReference = { nextId: 0, particles: [], constraints: [] };
const clothOrigin = { x: 160, y: 90 };
makeClothPatch(clothReference, clothOrigin, 4, 3, 20);
if (clothReference.particles.length !== 12 || clothReference.constraints.length !== 17) {
  throw new Error("makeClothPatch did not build 12 particles and 17 constraints");
}
const addClothParticles = addClothWorld.particles.length;
const addClothConstraints = addClothWorld.constraints.length;
recordEvent(addClothWorld, { type: "addCloth", point: clothOrigin });
if (addClothWorld.particles.length !== addClothParticles + 12) {
  throw new Error("addCloth event did not add 12 particles");
}
if (addClothWorld.constraints.length !== addClothConstraints + 17) {
  throw new Error("addCloth event did not add 17 constraints");
}
const firstClothParticle = addClothWorld.particles[addClothParticles];
if (!firstClothParticle.pinned || firstClothParticle.position.x !== clothOrigin.x || firstClothParticle.position.y !== clothOrigin.y) {
  throw new Error("addCloth event did not pin the first particle at the event point");
}
if (addClothWorld.recordedEvents.length !== 1) throw new Error("addCloth event was not recorded once");
const addClothRecorded = addClothWorld.recordedEvents[0];
if (
  addClothRecorded.type !== "addCloth" ||
  addClothRecorded.tick !== 0 ||
  addClothRecorded.point.x !== clothOrigin.x ||
  addClothRecorded.point.y !== clothOrigin.y
) {
  throw new Error("addCloth event was not stamped and recorded");
}

const eraseWorld = createWorld(SEED, 960, 540);
const erasedParticle = eraseWorld.particles.find(
  (particle) => particle.pinned && eraseWorld.constraints.some((constraint) => constraint.a === particle || constraint.b === particle),
);
if (erasedParticle === undefined) throw new Error("opening cloth has no constrained pinned particle");
const referencingConstraints = eraseWorld.constraints.filter(
  (constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle,
).length;
const eraseParticles = eraseWorld.particles.length;
const eraseConstraints = eraseWorld.constraints.length;
eraseWorld.bodies[0].sleeping = true;
recordEvent(eraseWorld, { type: "erase", targetId: erasedParticle.id });
if (eraseWorld.particles.includes(erasedParticle) || eraseWorld.particles.length !== eraseParticles - 1) {
  throw new Error("erase event did not remove the targeted particle");
}
if (eraseWorld.constraints.length !== eraseConstraints - referencingConstraints) {
  throw new Error("erase event did not drop the constraints referencing the erased particle");
}
if (eraseWorld.constraints.some((constraint) => constraint.a === erasedParticle || constraint.b === erasedParticle)) {
  throw new Error("erase event kept a constraint on the erased particle");
}
if (eraseWorld.bodies[0].sleeping) throw new Error("erase event did not wake a sleeping body");
if (eraseWorld.recordedEvents.length !== 1) throw new Error("erase event was not recorded once");
const eraseRecorded = eraseWorld.recordedEvents[0];
if (eraseRecorded.type !== "erase" || eraseRecorded.targetId !== erasedParticle.id || eraseRecorded.tick !== 0) {
  throw new Error("erase event was not stamped and recorded");
}
let eraseUnknownThrew = false;
const eraseRecordedBefore = eraseWorld.recordedEvents.length;
try {
  recordEvent(eraseWorld, { type: "erase", targetId: 999999 });
} catch {
  eraseUnknownThrew = true;
}
if (!eraseUnknownThrew) throw new Error("an erase event with an unknown target id did not throw");
if (eraseWorld.recordedEvents.length !== eraseRecordedBefore) {
  throw new Error("a throwing erase event was recorded");
}

const eraseBodyWorld = createWorld(SEED, 960, 540);
const erasedBody = eraseBodyWorld.bodies[0];
const wokenBody = eraseBodyWorld.bodies[1];
const eraseBodies = eraseBodyWorld.bodies.length;
wokenBody.sleeping = true;
eraseBodyWorld.grab = { target: erasedBody, point: { x: erasedBody.position.x, y: erasedBody.position.y } };
recordEvent(eraseBodyWorld, { type: "erase", targetId: erasedBody.id });
if (eraseBodyWorld.bodies.includes(erasedBody) || eraseBodyWorld.bodies.length !== eraseBodies - 1) {
  throw new Error("erase event did not remove the targeted body");
}
if (eraseBodyWorld.grab !== null) throw new Error("erase event did not clear a grab on the erased body");
if (wokenBody.sleeping) throw new Error("erase event did not wake every remaining body");

const eraseScene = {
  particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: true }],
  bodies: [{ id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 20 }],
};
const eraseParticleTarget = nearestErasable(eraseScene, { x: 10, y: 0 });
if (eraseParticleTarget === null || eraseParticleTarget.id !== 1) {
  throw new Error("nearestErasable did not find a pinned particle within 24 pixels");
}
const eraseBodyTarget = nearestErasable(eraseScene, { x: 105, y: 100 });
if (eraseBodyTarget === null || eraseBodyTarget.id !== 4) {
  throw new Error("nearestErasable did not find a body inside its outline");
}
if (nearestErasable(eraseScene, { x: 200, y: 200 }) !== null) {
  throw new Error("nearestErasable did not return null on empty space");
}

if (PAN_STEP !== 80) throw new Error("PAN_STEP is not 80 CSS pixels");
const panCameraState = createCamera();
panCamera(panCameraState, 1, 0);
if (panCameraState.x !== 80 || panCameraState.y !== 0) {
  throw new Error("panCamera did not move x by 80 CSS pixels at zoom 1");
}
const zoomedPan = createCamera();
zoomedPan.zoom = 2;
panCamera(zoomedPan, 1, 0);
if (zoomedPan.x !== 40 || zoomedPan.y !== 0) {
  throw new Error("panCamera did not move x by 80 divided by the zoom or changed y");
}
panCamera(zoomedPan, 0, 1);
if (zoomedPan.x !== 40 || zoomedPan.y !== 40) {
  throw new Error("panCamera changed x on a vertical step or did not move y by 80 divided by the zoom");
}
const centered = viewCenter(createCamera(), 800, 600);
if (centered.x !== 400 || centered.y !== 300) {
  throw new Error("viewCenter did not return the center of the default view");
}
const offsetCenter = viewCenter({ x: 10, y: 20, zoom: 2 }, 800, 600);
if (offsetCenter.x !== 210 || offsetCenter.y !== 170) {
  throw new Error("viewCenter did not account for camera position and zoom");
}

const zoomViewWidth = 800;
const zoomViewHeight = 600;
const zoomCameraState = createCamera();
const centerX = zoomCameraState.x + zoomViewWidth / (2 * zoomCameraState.zoom);
const centerY = zoomCameraState.y + zoomViewHeight / (2 * zoomCameraState.zoom);
zoomCamera(zoomCameraState, 1, zoomViewWidth, zoomViewHeight);
if (Math.abs(zoomCameraState.zoom - 1.25) > 1e-9) {
  throw new Error("zoomCamera did not multiply zoom by 1.25 for one step");
}
if (
  Math.abs(zoomCameraState.x + zoomViewWidth / (2 * zoomCameraState.zoom) - centerX) > 1e-9 ||
  Math.abs(zoomCameraState.y + zoomViewHeight / (2 * zoomCameraState.zoom) - centerY) > 1e-9
) {
  throw new Error("zoomCamera did not hold the viewport center fixed");
}
zoomCamera(zoomCameraState, -1, zoomViewWidth, zoomViewHeight);
if (Math.abs(zoomCameraState.zoom - 1) > 1e-9) {
  throw new Error("zoomCamera did not reverse a zoom-in step with one zoom-out step");
}
const clampedIn = createCamera();
for (let step = 0; step < 20; step += 1) zoomCamera(clampedIn, 1, zoomViewWidth, zoomViewHeight);
if (clampedIn.zoom !== 4) throw new Error("zoomCamera did not clamp repeated zoom-in steps at 4");
const clampedOut = createCamera();
for (let step = 0; step < 20; step += 1) zoomCamera(clampedOut, -1, zoomViewWidth, zoomViewHeight);
if (clampedOut.zoom !== 0.5) throw new Error("zoomCamera did not clamp repeated zoom-out steps at 0.5");

const resizedWorld = createWorld(SEED, 960, 540);
const resizedBody = resizedWorld.bodies[0];
const resizedRadius = bodyOutline(resizedBody).radius;
resizedBody.position = { x: -50, y: 100 };
resizedBody.velocity = { x: -10, y: 0 };
resizeWorld(resizedWorld, 800, 600);
if (resizedWorld.width !== 800 || resizedWorld.height !== 600) {
  throw new Error("resizeWorld did not set the world bounds");
}
if (resizedBody.position.x !== resizedRadius || resizedBody.position.y !== 100 || resizedBody.velocity.x !== 10) {
  throw new Error("resizeWorld did not clamp a body beyond the left edge at its radius");
}
resizedBody.position = { x: 1000, y: 100 };
resizedBody.velocity = { x: 10, y: 0 };
resizeWorld(resizedWorld, 800, 600);
if (resizedBody.position.x !== 800 - resizedRadius || resizedBody.velocity.x !== -10) {
  throw new Error("resizeWorld did not clamp a body beyond the right edge at its radius");
}
resizedBody.position = { x: 400, y: -20 };
resizedBody.velocity = { x: 0, y: -5 };
resizeWorld(resizedWorld, 800, 600);
if (resizedBody.position.y !== resizedRadius || resizedBody.position.x !== 400 || resizedBody.velocity.y !== 5) {
  throw new Error("resizeWorld did not clamp a body beyond the top edge at its radius");
}
resizedBody.position = { x: 400, y: 1000 };
resizedBody.velocity = { x: 0, y: 5 };
resizeWorld(resizedWorld, 800, 600);
if (resizedBody.position.y !== 600 - resizedRadius || resizedBody.velocity.y !== -5) {
  throw new Error("resizeWorld did not clamp a body beyond the bottom edge at its radius");
}
resizedBody.position = { x: 300, y: 200 };
resizedBody.velocity = { x: 3, y: 4 };
resizeWorld(resizedWorld, 800, 600);
if (
  resizedBody.position.x !== 300 ||
  resizedBody.position.y !== 200 ||
  resizedBody.velocity.x !== 3 ||
  resizedBody.velocity.y !== 4
) {
  throw new Error("resizeWorld changed a body already inside the bounds");
}

const trailWorld = createWorld(SEED, 960, 540);
const trailBody = trailWorld.bodies[0];
const trailParticle = trailWorld.particles[0];
if (trailFor(trailBody).length !== 0 || trailFor(trailParticle).length !== 0) {
  throw new Error("a fresh world has trail points before any step");
}
stepWorld(trailWorld);
const bodyTrailAfterOne = trailFor(trailBody);
const particleTrailAfterOne = trailFor(trailParticle);
if (
  bodyTrailAfterOne.length !== 1 ||
  bodyTrailAfterOne[0].x !== trailBody.position.x ||
  bodyTrailAfterOne[0].y !== trailBody.position.y
) {
  throw new Error("a body trail did not record its position after one step");
}
if (
  particleTrailAfterOne.length !== 1 ||
  particleTrailAfterOne[0].x !== trailParticle.position.x ||
  particleTrailAfterOne[0].y !== trailParticle.position.y
) {
  throw new Error("a particle trail did not record its position after one step");
}
for (let tick = 0; tick < TRAIL_LENGTH + 5; tick += 1) stepWorld(trailWorld);
if (trailFor(trailBody).length !== TRAIL_LENGTH) throw new Error("a body trail did not cap at TRAIL_LENGTH");
if (trailFor(trailParticle).length !== TRAIL_LENGTH) throw new Error("a particle trail did not cap at TRAIL_LENGTH");
const lastBodyTrailPoint = trailFor(trailBody)[TRAIL_LENGTH - 1];
if (lastBodyTrailPoint.x !== trailBody.position.x || lastBodyTrailPoint.y !== trailBody.position.y) {
  throw new Error("a body trail did not end at the current body position");
}
if (trailFor({}).length !== 0) throw new Error("trailFor returned points for an untracked item");

const motionWorld = createWorld(SEED, 960, 540);
for (let tick = 0; tick < 2400; tick += 1) stepWorld(motionWorld);
const motionParticlesBefore = motionWorld.particles.map((particle) => ({ ...particle.position }));
const motionBodiesBefore = motionWorld.bodies.map((body) => ({ ...body.position }));
for (let tick = 0; tick < 60; tick += 1) stepWorld(motionWorld);
let maxParticleMotion = 0;
for (let index = 0; index < motionWorld.particles.length; index += 1) {
  const before = motionParticlesBefore[index];
  const after = motionWorld.particles[index].position;
  const moved = Math.hypot(after.x - before.x, after.y - before.y);
  if (moved > maxParticleMotion) maxParticleMotion = moved;
}
let maxBodyMotion = 0;
for (let index = 0; index < motionWorld.bodies.length; index += 1) {
  const before = motionBodiesBefore[index];
  const after = motionWorld.bodies[index].position;
  const moved = Math.hypot(after.x - before.x, after.y - before.y);
  if (moved > maxBodyMotion) maxBodyMotion = moved;
}
if (!(maxParticleMotion > 0.5)) throw new Error("opening particles do not move across a long watch");
if (!(maxBodyMotion > 0.5)) throw new Error("opening bodies do not move across a long watch");
for (const body of motionWorld.bodies) {
  const trail = trailFor(body);
  if (trail.length !== TRAIL_LENGTH) throw new Error("an opening body trail did not fill TRAIL_LENGTH");
  const xs = trail.map((point) => point.x);
  const span = Math.max(...xs) - Math.min(...xs);
  if (!(span > 1)) throw new Error("an opening body trail has no visible horizontal span");
}

const clothWorld = createWorld(SEED, 960, 540);
const clothParticleCount = clothWorld.particles.length;
const clothConstraintCount = clothWorld.constraints.length;
recordEvent(clothWorld, { type: "addCloth", point: { x: 160, y: 90 } });
if (clothWorld.particles.length !== clothParticleCount + 12) {
  throw new Error("added cloth did not append 12 particles after the opening cloth");
}
const addedPatch = clothWorld.particles.slice(60);
const topRowBefore = addedPatch.slice(0, 4).map((particle) => ({ ...particle.position }));
const bottomRightBefore = { ...addedPatch[11].position };
for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
for (let index = 0; index < 4; index += 1) {
  const particle = addedPatch[index];
  if (particle.position.x !== topRowBefore[index].x || particle.position.y !== topRowBefore[index].y) {
    throw new Error("an added cloth top-row particle moved off its pin");
  }
}
const bottomRightMoved = Math.hypot(
  addedPatch[11].position.x - bottomRightBefore.x,
  addedPatch[11].position.y - bottomRightBefore.y,
);
if (!(bottomRightMoved > 1)) throw new Error("an added cloth patch did not swing in its first 60 ticks");
for (let tick = clothWorld.tick; tick < 2400; tick += 1) stepWorld(clothWorld);
const clothBefore = addedPatch.map((particle) => ({ ...particle.position }));
for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
let maxAddedMotion = 0;
for (let index = 0; index < addedPatch.length; index += 1) {
  const after = addedPatch[index].position;
  const moved = Math.hypot(after.x - clothBefore[index].x, after.y - clothBefore[index].y);
  if (moved > maxAddedMotion) maxAddedMotion = moved;
}
if (!(maxAddedMotion > 0.5)) throw new Error("an added cloth patch stopped moving by tick 2400");
const erasedCorner = addedPatch[8];
recordEvent(clothWorld, { type: "erase", targetId: erasedCorner.id });
const remainingPatch = addedPatch.filter((particle) => particle !== erasedCorner);
if (remainingPatch.length !== 11 || remainingPatch.some((particle) => !clothWorld.particles.includes(particle))) {
  throw new Error("erasing the bottom-left corner removed more than that particle from the patch");
}
if (clothWorld.particles.length !== 71) throw new Error("erasing the bottom-left corner left the wrong particle total");
if (clothWorld.constraints.length !== clothConstraintCount + 15) {
  throw new Error("erasing the bottom-left corner left the wrong constraint total");
}
const remainingBefore = remainingPatch.map((particle) => ({ ...particle.position }));
for (let tick = 0; tick < 60; tick += 1) stepWorld(clothWorld);
let maxRemainingMotion = 0;
for (let index = 0; index < remainingPatch.length; index += 1) {
  const after = remainingPatch[index].position;
  const moved = Math.hypot(after.x - remainingBefore[index].x, after.y - remainingBefore[index].y);
  if (moved > maxRemainingMotion) maxRemainingMotion = moved;
}
if (!(maxRemainingMotion > 0.5)) throw new Error("the remaining added cloth stopped moving after erasing the corner");

console.log("ok");
