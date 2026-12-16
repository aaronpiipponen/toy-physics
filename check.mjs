// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { clampBodiesInside, clearTrails, createWorld, stepWorld, SEED, TRAIL_LENGTH, VIEW_FLOOR_MARGIN, worldHeightForView } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import {
  ADD_BODY_RADIUS,
  ADD_CLOTH_COLUMNS,
  ADD_CLOTH_ROWS,
  recordEvent,
  applyEvent,
} from "./js/events.js";
import {
  clampCamera,
  createCamera,
  createKeyboardTools,
  createPointerTools,
  CURSOR_STEP,
  nearestErasable,
  nearestGrabbable,
  outlineContains,
  panCamera,
  screenToWorld,
  ZOOM_FACTOR,
  ZOOM_MAX,
  zoomCamera,
} from "./js/interaction.js";
import { drawWorld, GRAB_MARK_COLOR, KIND_COLORS, SHAPE_COLOR, TRAIL_COLOR } from "./js/render.js";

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
const eventsBeforeThrowingRecord = pinned.recordedEvents.length;
let unknownRecordThrew = false;
try {
  recordEvent(pinned, { type: "unknown" });
} catch (error) {
  unknownRecordThrew = error.message.startsWith("unknown event type");
}
if (!unknownRecordThrew) throw new Error("recording an unknown event type did not throw");
if (pinned.recordedEvents.length !== eventsBeforeThrowingRecord) throw new Error("a throwing unknown event was recorded");
let grabFreeMoveThrew = false;
try {
  recordEvent(pinned, { type: "move", point: { x: 0, y: 0 } });
} catch (error) {
  grabFreeMoveThrew = error.message === "move event with no grab";
}
if (!grabFreeMoveThrew) throw new Error("recording a move with no grab did not throw");
if (pinned.recordedEvents.length !== eventsBeforeThrowingRecord) throw new Error("a throwing move event was recorded");

const lookupWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 110, y: 100 }, pinned: false },
    { id: 3, position: { x: 0, y: 0 }, pinned: false },
  ],
  bodies: [
    { id: 4, kind: "circle", position: { x: 105, y: 100 }, radius: 30, material: "default" },
    { id: 5, kind: "circle", position: { x: 300, y: 300 }, radius: 20, material: "default" },
  ],
};
if (nearestGrabbable(lookupWorld, { x: 110, y: 100 })?.id !== 2) throw new Error("nearestGrabbable did not prefer a free particle inside its radius");
if (nearestGrabbable(lookupWorld, { x: 80, y: 100 })?.id !== 4) throw new Error("nearestGrabbable did not skip the pinned particle for the containing body");
if (nearestGrabbable(lookupWorld, { x: 310, y: 300 })?.id !== 5) throw new Error("nearestGrabbable did not find a body inside its outline");
if (nearestGrabbable(lookupWorld, { x: 500, y: 500 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");

const square = { kind: "polygon", points: [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }] };
if (!outlineContains(square, { x: 20, y: 20 })) throw new Error("outlineContains missed a point inside a polygon outline");
if (outlineContains(square, { x: 50, y: 20 })) throw new Error("outlineContains accepted a point outside a polygon outline");
const circleOutline = { kind: "circle", center: { x: 10, y: 10 }, radius: 5 };
if (!outlineContains(circleOutline, { x: 13, y: 10 }) || outlineContains(circleOutline, { x: 20, y: 10 })) throw new Error("outlineContains is wrong for a circle outline");

const dragged = createWorld(SEED, 960, 540);
const draggedBody = dragged.bodies[0];
const startX = draggedBody.position.x;
draggedBody.sleeping = true;
const grabPoint = { x: startX + 200, y: draggedBody.position.y };
recordEvent(dragged, { type: "grab", targetId: draggedBody.id, point: grabPoint });
if (dragged.grab?.target !== draggedBody) throw new Error("grab event did not set the grabbed body");
stepWorld(dragged);
if (draggedBody.sleeping) throw new Error("grab event left its body sleeping after one tick");
if (!(draggedBody.position.x > startX)) throw new Error("grabbed body did not move toward the grab point after one tick");
if (draggedBody.position.x === grabPoint.x) throw new Error("grabbed body was placed on the grab point");
const movePoint = { x: startX + 100, y: draggedBody.position.y + 50 };
recordEvent(dragged, { type: "move", point: movePoint });
if (dragged.grab.point.x !== movePoint.x || dragged.grab.point.y !== movePoint.y) throw new Error("move event did not update the grab point");
recordEvent(dragged, { type: "release" });
if (dragged.grab !== null) throw new Error("release event did not clear the grab");

const addedBodyWorld = createWorld(SEED, 960, 540);
const bodyCountBeforeAdd = addedBodyWorld.bodies.length;
recordEvent(addedBodyWorld, { type: "addBody", point: { x: 500, y: 200 } });
const addedBody = addedBodyWorld.bodies[addedBodyWorld.bodies.length - 1];
if (addedBodyWorld.bodies.length !== bodyCountBeforeAdd + 1) throw new Error("addBody did not grow the body count by one");
if (addedBody.position.x !== 500 || addedBody.position.y !== 200 || addedBody.radius !== ADD_BODY_RADIUS) {
  throw new Error("addBody placed its body at the wrong point or radius");
}
if (!addedBodyWorld.recordedEvents.some((event) => event.type === "addBody")) throw new Error("addBody was not recorded");

const addedClothWorld = createWorld(SEED, 960, 540);
const particleCountBeforeCloth = addedClothWorld.particles.length;
const constraintCountBeforeCloth = addedClothWorld.constraints.length;
recordEvent(addedClothWorld, { type: "addCloth", point: { x: 600, y: 100 } });
if (addedClothWorld.particles.length !== particleCountBeforeCloth + ADD_CLOTH_COLUMNS * ADD_CLOTH_ROWS) {
  throw new Error("addCloth did not grow the particle count by 24");
}
if (addedClothWorld.constraints.length !== constraintCountBeforeCloth + 38) {
  throw new Error("addCloth did not grow the constraint count by 38");
}
const patchParticles = addedClothWorld.particles.slice(particleCountBeforeCloth);
if (!patchParticles.slice(0, ADD_CLOTH_COLUMNS).every((particle) => particle.pinned)) {
  throw new Error("addCloth left its top row unpinned");
}

const eraseBodyWorld = createWorld(SEED, 960, 540);
const erasedBody = eraseBodyWorld.bodies[0];
for (const candidate of eraseBodyWorld.bodies) candidate.sleeping = true;
recordEvent(eraseBodyWorld, { type: "grab", targetId: erasedBody.id, point: { ...erasedBody.position } });
recordEvent(eraseBodyWorld, { type: "erase", targetId: erasedBody.id });
if (eraseBodyWorld.bodies.includes(erasedBody)) throw new Error("erase did not remove the named body");
if (!eraseBodyWorld.bodies.every((candidate) => !candidate.sleeping)) throw new Error("erase left a sleeping body asleep");
if (eraseBodyWorld.grab !== null) throw new Error("erase did not clear a grab on the erased body");

const eraseParticleWorld = createWorld(SEED, 960, 540);
const constrained = eraseParticleWorld.constraints[0].a;
const constraintTotalBeforeErase = eraseParticleWorld.constraints.length;
const touchingBeforeErase = eraseParticleWorld.constraints.filter(
  (constraint) => constraint.a === constrained || constraint.b === constrained,
).length;
recordEvent(eraseParticleWorld, { type: "erase", targetId: constrained.id });
if (eraseParticleWorld.particles.includes(constrained)) throw new Error("erase did not remove the named particle");
if (eraseParticleWorld.constraints.some((constraint) => constraint.a === constrained || constraint.b === constrained)) {
  throw new Error("erase left a constraint touching the erased particle");
}
if (eraseParticleWorld.constraints.length !== constraintTotalBeforeErase - touchingBeforeErase) {
  throw new Error("erase dropped the wrong constraints");
}

if (nearestErasable(lookupWorld, { x: 100, y: 100 })?.id !== 1) throw new Error("nearestErasable did not find a pinned particle inside its radius");
if (nearestErasable(lookupWorld, { x: 500, y: 500 }) !== null) throw new Error("nearestErasable did not return null on empty space");

const panCameraAtOne = createCamera();
const panOrigin = screenToWorld(panCameraAtOne, { x: 0, y: 0 });
panCamera(panCameraAtOne, 48, 0);
const panMoved = screenToWorld(panCameraAtOne, { x: 0, y: 0 });
if (panMoved.x !== panOrigin.x + 48 || panMoved.y !== panOrigin.y) {
  throw new Error("panCamera moved the view by the wrong step at zoom 1");
}
const panCameraAtTwo = createCamera();
panCameraAtTwo.zoom = 2;
panCamera(panCameraAtTwo, 48, 0);
if (screenToWorld(panCameraAtTwo, { x: 0, y: 0 }).x !== 24) {
  throw new Error("panCamera did not divide its step by the zoom");
}

const zoomTestCamera = createCamera();
zoomTestCamera.x = 10;
zoomTestCamera.y = 20;
const centreBeforeZoom = screenToWorld(zoomTestCamera, { x: 240, y: 180 });
zoomCamera(zoomTestCamera, ZOOM_FACTOR, 480, 360);
const centreAfterZoom = screenToWorld(zoomTestCamera, { x: 240, y: 180 });
if (centreAfterZoom.x !== centreBeforeZoom.x || centreAfterZoom.y !== centreBeforeZoom.y) {
  throw new Error("zoomCamera moved the world point at the view centre");
}
for (let step = 0; step < 20; step += 1) zoomCamera(zoomTestCamera, ZOOM_FACTOR, 480, 360);
if (zoomTestCamera.zoom !== ZOOM_MAX) throw new Error("zoomCamera did not clamp at ZOOM_MAX");

const clampTestCamera = createCamera();
clampCamera(clampTestCamera, 480, 360, 400, 300);
panCamera(clampTestCamera, 1000, 1000);
clampCamera(clampTestCamera, 480, 360, 300, 200);
if (clampTestCamera.x !== 0 || clampTestCamera.y !== 0) throw new Error("clampCamera did not pin a camera past the world edge inside");

const clampWorld = createWorld(SEED, 200, 150);
const outsideBody = clampWorld.bodies[0];
outsideBody.position = { x: 500, y: 400 };
clampBodiesInside(clampWorld);
if (
  outsideBody.position.x !== 200 - outsideBody.radius ||
  outsideBody.position.y !== 150 - outsideBody.radius ||
  outsideBody.position.x < outsideBody.radius ||
  outsideBody.position.y < outsideBody.radius
) {
  throw new Error("clampBodiesInside did not land a body outside a shrunken world inside it");
}

const trailWorld = createWorld(SEED, 960, 540);
const trailBody = trailWorld.bodies[0];
for (let tick = 0; tick < 3; tick += 1) stepWorld(trailWorld);
const trailAfterThree = trailWorld.trails.get(trailBody.id);
if (!trailAfterThree || trailAfterThree.length !== 3) throw new Error("trail did not hold three points after three ticks");
const trailLast = trailAfterThree[trailAfterThree.length - 1];
if (trailLast.x !== trailBody.position.x || trailLast.y !== trailBody.position.y) {
  throw new Error("trail did not end at the body position");
}
for (let tick = 3; tick < TRAIL_LENGTH + 5; tick += 1) stepWorld(trailWorld);
if (trailWorld.trails.get(trailBody.id).length !== TRAIL_LENGTH) throw new Error("trail did not stay at TRAIL_LENGTH points");
clearTrails(trailWorld);
if (trailWorld.trails.size !== 0) throw new Error("clearTrails did not empty the trail map");
stepWorld(trailWorld);
if (!trailWorld.trails.size || [...trailWorld.trails.values()].some((trail) => trail.length !== 1)) {
  throw new Error("one tick after clearTrails did not repopulate only current trail entries");
}
const openingViewWorld = createWorld(SEED, 960, worldHeightForView(540));
if (worldHeightForView(540) !== 492) throw new Error("worldHeightForView(540) is not 492");
if (worldHeightForView(10) !== 1) throw new Error("worldHeightForView(10) is not 1");
if (VIEW_FLOOR_MARGIN !== 48) throw new Error("VIEW_FLOOR_MARGIN is not 48");
for (let tick = 0; tick < 600; tick += 1) stepWorld(openingViewWorld);
if (openingViewWorld.bodies.some((candidate) => candidate.position.y + candidate.radius > openingViewWorld.height)) {
  throw new Error("a settled body bottom lies below the opening view world height");
}
recordEvent(trailWorld, { type: "erase", targetId: trailBody.id });
if (trailWorld.trails.has(trailBody.id)) throw new Error("erase did not remove the trail entry");

let keyboardWorld = createWorld(SEED, 960, 540);
const keyboardTools = createKeyboardTools(() => keyboardWorld);
const keyEvent = (code, extra = {}) => ({ code, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...extra });
if (keyboardTools.getCursor() !== null) throw new Error("keyboard cursor started present");
if (!keyboardTools.handleKeyDown(keyEvent("ArrowRight"))) throw new Error("ArrowRight was not handled");
const cursorAfterArrow = keyboardTools.getCursor();
if (cursorAfterArrow.x !== 480 + CURSOR_STEP || cursorAfterArrow.y !== 270) {
  throw new Error("ArrowRight did not move the cursor from the centre by CURSOR_STEP");
}
const bodiesBeforeKeyAdd = keyboardWorld.bodies.length;
if (!keyboardTools.handleKeyDown(keyEvent("KeyB"))) throw new Error("KeyB was not handled");
if (keyboardWorld.bodies.length !== bodiesBeforeKeyAdd + 1) throw new Error("KeyB did not add a body at the cursor");
const keyAddedBody = keyboardWorld.bodies[keyboardWorld.bodies.length - 1];
if (keyAddedBody.position.x !== cursorAfterArrow.x || keyAddedBody.position.y !== cursorAfterArrow.y) {
  throw new Error("KeyB body was not placed at the cursor");
}
if (!keyboardTools.handleKeyDown(keyEvent("KeyB", { repeat: true }))) throw new Error("repeated KeyB was not handled");
if (keyboardWorld.bodies.length !== bodiesBeforeKeyAdd + 1) throw new Error("repeated KeyB added a body");
if (!keyboardTools.handleKeyDown(keyEvent("KeyG"))) throw new Error("KeyG was not handled");
if (!keyboardWorld.grab || keyboardWorld.grab.target !== keyAddedBody) throw new Error("KeyG did not grab the body at the cursor");
keyboardTools.handleKeyDown(keyEvent("ArrowRight"));
const cursorAfterGrabArrow = keyboardTools.getCursor();
if (keyboardWorld.grab.point.x !== cursorAfterGrabArrow.x || keyboardWorld.grab.point.y !== cursorAfterGrabArrow.y) {
  throw new Error("an arrow during a keyboard grab did not move the grab point to the cursor");
}
keyboardTools.handleKeyDown(keyEvent("KeyG", { repeat: true }));
if (keyboardWorld.recordedEvents.filter((event) => event.type === "grab").length !== 1) {
  throw new Error("repeated KeyG recorded a second grab");
}
if (!keyboardTools.handleKeyUp(keyEvent("KeyG"))) throw new Error("KeyG keyup was not handled");
if (keyboardWorld.grab !== null) throw new Error("KeyG keyup did not release the keyboard grab");
keyboardTools.handleKeyDown(keyEvent("ArrowLeft"));
keyboardTools.handleKeyDown(keyEvent("KeyG"));
if (!keyboardWorld.grab) throw new Error("second KeyG did not grab for the world swap case");
const releasesBeforeModifierKeyUp = keyboardWorld.recordedEvents.filter((event) => event.type === "release").length;
if (!keyboardTools.handleKeyUp(keyEvent("KeyG", { ctrlKey: true }))) throw new Error("a modifier-held KeyG keyup was not handled");
if (keyboardWorld.grab !== null) throw new Error("a modifier-held KeyG keyup did not release the keyboard grab");
if (keyboardWorld.recordedEvents.filter((event) => event.type === "release").length !== releasesBeforeModifierKeyUp + 1) {
  throw new Error("a modifier-held KeyG keyup did not record exactly one release");
}
keyboardTools.handleKeyDown(keyEvent("KeyG"));
if (!keyboardWorld.grab) throw new Error("third KeyG did not grab for the world swap case");
const replacementWorld = createWorld(SEED, 960, 540);
const replacementEventsBefore = replacementWorld.recordedEvents.length;
keyboardWorld = replacementWorld;
keyboardTools.handleKeyDown(keyEvent("ArrowRight"));
if (replacementWorld.recordedEvents.length !== replacementEventsBefore) {
  throw new Error("a held keyboard grab recorded a move on the replacement world");
}
keyboardTools.handleKeyUp(keyEvent("KeyG"));
if (replacementWorld.recordedEvents.length !== replacementEventsBefore) {
  throw new Error("a held keyboard grab recorded a release on the replacement world");
}
const eventsBeforeIgnoredKeys = keyboardWorld.recordedEvents.length;
if (keyboardTools.handleKeyDown(keyEvent("KeyB", { ctrlKey: true }))) throw new Error("ctrl KeyB was handled");
if (keyboardWorld.recordedEvents.length !== eventsBeforeIgnoredKeys) throw new Error("ctrl KeyB recorded an event");
if (keyboardTools.handleKeyDown(keyEvent("KeyZ"))) throw new Error("KeyZ was handled");
if (keyboardWorld.recordedEvents.length !== eventsBeforeIgnoredKeys) throw new Error("KeyZ recorded an event");

const pointerHandlers = {};
const fakeCanvas = {
  addEventListener(type, handler) { pointerHandlers[type] = handler; },
  getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540 }; },
  setPointerCapture() {},
};
const pointerWorld = createWorld(SEED, 960, 540);
const pointerBody = pointerWorld.bodies[0];
pointerBody.position = { x: 480, y: 270 };
const pointerTools = createPointerTools(fakeCanvas, () => pointerWorld, (point) => point);
pointerTools.setTool("drag");
const pointerEvent = (extra = {}) => ({ pointerId: 1, isPrimary: true, button: 0, clientX: 480, clientY: 270, ...extra });
pointerHandlers.pointerdown(pointerEvent({ button: 2 }));
if (pointerWorld.recordedEvents.length !== 0 || pointerWorld.grab !== null) throw new Error("a right-button press recorded a grab");
pointerHandlers.pointerdown(pointerEvent());
if (pointerWorld.grab?.target !== pointerBody) throw new Error("a primary press did not grab the body under the pointer");
const eventsAfterPointerGrab = pointerWorld.recordedEvents.length;
pointerHandlers.pointerdown(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 500, clientY: 300 }));
pointerHandlers.pointermove(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 520, clientY: 310 }));
pointerHandlers.pointerup(pointerEvent({ pointerId: 2, isPrimary: false, clientX: 520, clientY: 310 }));
if (pointerWorld.recordedEvents.length !== eventsAfterPointerGrab) throw new Error("a second pointer recorded an event during a drag");
if (pointerWorld.grab?.target !== pointerBody) throw new Error("a second pointer changed the grabbed target");
pointerHandlers.pointermove(pointerEvent({ clientX: 500, clientY: 300 }));
if (pointerWorld.grab.point.x !== 500 || pointerWorld.grab.point.y !== 300) throw new Error("the owning pointer move did not update the grab point");
pointerHandlers.pointerup(pointerEvent({ clientX: 500, clientY: 300 }));
if (pointerWorld.grab !== null) throw new Error("the owning pointer up did not clear the grab");
if (pointerWorld.recordedEvents.filter((event) => event.type === "release").length !== 1) throw new Error("the owning pointer up did not record exactly one release");

pointerHandlers.pointerdown(pointerEvent());
if (pointerWorld.grab?.target !== pointerBody) throw new Error("the interleave pointer press did not grab the body");
const interleaveKeys = createKeyboardTools(() => pointerWorld);
const eventsBeforeInterleaveKeyGrab = pointerWorld.recordedEvents.length;
if (!interleaveKeys.handleKeyDown(keyEvent("KeyG"))) throw new Error("KeyG during a pointer drag was not handled");
if (pointerWorld.recordedEvents.length !== eventsBeforeInterleaveKeyGrab) throw new Error("KeyG recorded a second grab during a pointer drag");
if (pointerWorld.grab?.target !== pointerBody) throw new Error("KeyG during a pointer drag changed the grabbed target");
if (!interleaveKeys.handleKeyDown(keyEvent("KeyE"))) throw new Error("KeyE during a pointer drag was not handled");
if (pointerWorld.grab !== null) throw new Error("KeyE did not clear the grab on the erased body");
const eventsBeforeMoveAfterErase = pointerWorld.recordedEvents.length;
pointerHandlers.pointermove(pointerEvent({ clientX: 520, clientY: 300 }));
if (pointerWorld.recordedEvents.length !== eventsBeforeMoveAfterErase) throw new Error("the owning pointer recorded a move after its grab was erased");

const recordedTransforms = [];
const recordedClears = [];
const recordedStrokes = [];
const fakeContext = {
  canvas: { width: 1600, height: 1200 },
  strokeStyle: "",
  setTransform(...args) { recordedTransforms.push(args); },
  clearRect(...args) { recordedClears.push(args); },
  beginPath() {},
  moveTo() {},
  lineTo() {},
  stroke() { recordedStrokes.push(this.strokeStyle); },
  arc() {},
  fill() {},
  closePath() {},
};
const renderCamera = { x: 10, y: 20, zoom: 2 };
drawWorld(fakeContext, createWorld(SEED, 960, 540), 800, 600, renderCamera, 2, false, false, null);
const drawingTransform = recordedTransforms[1];
if (
  drawingTransform[0] !== 4 || drawingTransform[1] !== 0 || drawingTransform[2] !== 0 ||
  drawingTransform[3] !== 4 || drawingTransform[4] !== -40 || drawingTransform[5] !== -80
) {
  throw new Error("drawWorld built the wrong drawing transform");
}
if (recordedClears[0][2] !== 1600 || recordedClears[0][3] !== 1200) {
  throw new Error("drawWorld clear did not cover the backing size");
}

const renderWorld = createWorld(SEED, 960, 540);
for (let tick = 0; tick < 3; tick += 1) stepWorld(renderWorld);
recordedStrokes.length = 0;
drawWorld(fakeContext, renderWorld, 800, 600, renderCamera, 2, true, true, { x: 100, y: 100 });
if (!recordedStrokes.includes(TRAIL_COLOR)) throw new Error("drawWorld with trails on did not stroke trails");
if (!recordedStrokes.includes(SHAPE_COLOR)) throw new Error("drawWorld with shapes on did not stroke body outlines");
recordedStrokes.length = 0;
drawWorld(fakeContext, renderWorld, 800, 600, renderCamera, 2, false, false, null);
if (recordedStrokes.includes(TRAIL_COLOR)) throw new Error("drawWorld with trails off stroked trails");
if (recordedStrokes.includes(SHAPE_COLOR)) throw new Error("drawWorld with shapes off stroked body outlines");

const stylesheet = readFileSync(new URL("./style.css", import.meta.url), "utf8");
if (!stylesheet.includes('[aria-pressed="true"]')) throw new Error("style.css has no aria-pressed pressed rule");
const pageHtml = readFileSync(new URL("./index.html", import.meta.url), "utf8");
if (!pageHtml.includes("Space")) throw new Error("index.html has no Space shortcut text");
const appSource = readFileSync(new URL("./js/app.js", import.meta.url), "utf8");
if (!appSource.includes('"Space"')) throw new Error('js/app.js has no "Space" case');
const background = stylesheet.match(/background:\s*(#[0-9a-fA-F]{6})/)?.[1];
if (!background) throw new Error("page background color not found in style.css");
const colors = [...Object.values(KIND_COLORS), TRAIL_COLOR, SHAPE_COLOR, GRAB_MARK_COLOR, ...Object.values(MATERIALS).map((material) => material.color), background];
if (new Set(colors.map((color) => color.toLowerCase())).size !== colors.length) throw new Error("kind, material and background colors are not pairwise different");
console.log("ok");
