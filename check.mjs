// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, the clock and the accessible names.
// The clock and accessible-name blocks are independent of the opening-state blocks.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, deserializeWorld, resizeWorld, serializeWorld, stepWorld, FIXED_DT, SEED } from "./js/world.js";
import { PRESETS, replayScenario } from "./js/scenarios.js";
import { MAX_CATCHUP_TICKS, advanceClock, recordStepMs } from "./js/clock.js";
import { pinParticle, unpinParticle } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle } from "./js/bodies.js";
import { applyEvent, recordEvent } from "./js/events.js";
import { createCamera, createPointerTools, nearestGrabbable, outlineContains, panCamera, screenToWorld, zoomCamera } from "./js/interaction.js";
import { KIND_COLORS, createTrails, recordTrails } from "./js/render.js";
import { distance } from "./js/vec2.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity })),
  };
}

if (PRESETS[0].name !== "Opening") throw new Error("opening preset is not the first preset");
for (const preset of PRESETS) {
  const presetFirst = createWorld(SEED, 960, 540);
  preset.build(presetFirst);
  const presetSecond = createWorld(SEED, 960, 540);
  preset.build(presetSecond);
  const presetA = snapshot(presetFirst);
  const presetB = snapshot(presetSecond);
  if (
    presetA.particles.length === 0 && presetA.bodies.length === 0 ||
    presetA.particles.length !== presetB.particles.length ||
    presetA.bodies.length !== presetB.bodies.length ||
    JSON.stringify(presetA) !== JSON.stringify(presetB)
  ) {
    throw new Error(`preset ${preset.name} build differs between two worlds`);
  }
  if (preset.name === "Opening") {
    const plainOpening = createWorld(SEED, 960, 540);
    if (
      presetA.particles.length !== plainOpening.particles.length ||
      presetA.bodies.length !== plainOpening.bodies.length
    ) {
      throw new Error("opening preset counts differ from the plain opening counts");
    }
  }
  if (preset.name === "Stress" && presetFirst.bodies.length !== 2000) {
    throw new Error("stress preset does not hold exactly 2000 bodies");
  }
}
const ropeDrop = PRESETS.find((preset) => preset.name === "Rope Drop");
const ropeWorld = createWorld(SEED, 960, 540);
ropeDrop.build(ropeWorld);
const ropeStart = snapshot(ropeWorld);
for (let tick = 0; tick < 120; tick += 1) stepWorld(ropeWorld);
const ropeAfter = snapshot(ropeWorld);
let ropeMaxXDisplacement = 0;
for (let index = 0; index < ropeStart.particles.length; index += 1) {
  ropeMaxXDisplacement = Math.max(
    ropeMaxXDisplacement,
    Math.abs(ropeAfter.particles[index].x - ropeStart.particles[index].x),
  );
}
if (!(ropeMaxXDisplacement > 40)) {
  throw new Error(`rope drop particles move at most ${ropeMaxXDisplacement} px in x over 120 ticks`);
}
const stackCorner = PRESETS.find((preset) => preset.name === "Stack Corner");
const stackWorld = createWorld(SEED, 960, 540);
stackCorner.build(stackWorld);
for (let tick = 0; tick < 400; tick += 1) stepWorld(stackWorld);
const stackSnapshot = snapshot(stackWorld);
const stackDistinct = new Set(
  stackSnapshot.bodies.map((body) => `${Math.round(body.x)},${Math.round(body.y)}`),
);
const stackYs = stackSnapshot.bodies.map((body) => body.y);
const stackVerticalSpan = Math.max(...stackYs) - Math.min(...stackYs);
if (
  stackWorld.bodies.length !== 16 ||
  stackDistinct.size < 14 ||
  stackVerticalSpan < 70
) {
  throw new Error(
    `stack corner holds ${stackWorld.bodies.length} bodies at ${stackDistinct.size} positions over a ${stackVerticalSpan} px vertical span at tick 400`,
  );
}
const clothDrape = PRESETS.find((preset) => preset.name === "Cloth Drape");
const drapeWorld = createWorld(SEED, 960, 540);
clothDrape.build(drapeWorld);
const drapeTickZero = snapshot(drapeWorld);
const resetWorld = createWorld(SEED, 960, 540);
clothDrape.build(resetWorld);
if (resetWorld.tick !== 0 || JSON.stringify(snapshot(resetWorld)) !== JSON.stringify(drapeTickZero)) {
  throw new Error("reset does not reproduce the Cloth Drape tick zero positions");
}

const idWorld = createWorld(SEED, 960, 540);
const liveIds = [
  ...idWorld.particles.map((particle) => particle.id),
  ...idWorld.bodies.map((body) => body.id),
];
if (
  !liveIds.every((id) => Number.isInteger(id)) ||
  new Set(liveIds).size !== liveIds.length ||
  !liveIds.every((id) => id < idWorld.nextId)
) {
  throw new Error("live particle and body ids are not distinct integers below nextId");
}
for (const items of [idWorld.particles, idWorld.bodies]) {
  for (let index = 1; index < items.length; index += 1) {
    if (items[index].id <= items[index - 1].id) {
      throw new Error("live ids do not increase in array order");
    }
  }
}
const pinTarget = idWorld.particles.find((particle) => particle.pinned === false);
pinTarget.previous.x = pinTarget.position.x + 25;
pinTarget.previous.y = pinTarget.position.y + 25;
pinParticle(idWorld, pinTarget);
if (
  pinTarget.pinned !== true ||
  pinTarget.previous.x !== pinTarget.position.x ||
  pinTarget.previous.y !== pinTarget.position.y ||
  pinTarget.previous === pinTarget.position
) {
  throw new Error("pinParticle does not pin and copy position values into previous");
}
pinTarget.previous.x = pinTarget.position.x + 25;
pinTarget.previous.y = pinTarget.position.y + 25;
const pinTargetPositionBeforeUnpin = { ...pinTarget.position };
unpinParticle(idWorld, pinTarget);
if (
  pinTarget.pinned !== false ||
  pinTarget.previous.x !== pinTargetPositionBeforeUnpin.x + 25 ||
  pinTarget.previous.y !== pinTargetPositionBeforeUnpin.y + 25 ||
  pinTarget.position.x !== pinTargetPositionBeforeUnpin.x ||
  pinTarget.position.y !== pinTargetPositionBeforeUnpin.y
) {
  throw new Error("unpinParticle changes pinned and leaves the offset previous and position untouched");
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
if (!Array.isArray(first.recordedEvents) || first.recordedEvents.length !== 0) {
  throw new Error(`built world recordedEvents is not an empty array: ${String(first.recordedEvents)}`);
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
// Outline containment for a hand-built convex polygon and for a body outline.
{
  const square = { kind: "polygon", points: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }] };
  if (!outlineContains(square, { x: 5, y: 5 })) throw new Error("polygon outline does not contain its center");
  if (outlineContains(square, { x: 15, y: 5 })) throw new Error("polygon outline contains an outside point");
  const world = createWorld(SEED, 960, 540);
  const outline = bodyOutline(world.bodies[0]);
  if (!outlineContains(outline, world.bodies[0].position)) throw new Error("body outline does not contain its center");
  if (outlineContains(outline, { x: outline.center.x + 100, y: outline.center.y })) {
    throw new Error("body outline contains a point 100 pixels away");
  }
}

// Grab lookup prefers an unpinned particle, then a containing body, then null.
{
  const world = createWorld(SEED, 960, 540);
  const atBody = nearestGrabbable(world, { x: 200, y: 80 });
  if (!atBody || !world.particles.includes(atBody)) throw new Error("nearest grabbable does not prefer the nearby particle");
  const isolated = world.bodies.find((body) =>
    world.particles.every((particle) => particle.pinned || distance(particle.position, body.position) > 24));
  if (!isolated) throw new Error("no body is isolated from unpinned particles");
  if (nearestGrabbable(world, { ...isolated.position }) !== isolated) {
    throw new Error("nearest grabbable does not return the isolated body");
  }
  if (nearestGrabbable(world, { x: 480, y: 270 }) !== null) throw new Error("nearest grabbable returns a target in empty space");
}

// A recorded grab, move and release pull a body toward the point without placing it there.
{
  const world = createWorld(SEED, 960, 540);
  const body = world.bodies[0];
  const point = { x: body.position.x + 100, y: body.position.y + 60 };
  const grabDistance = distance(body.position, point);
  const grabTick = world.tick;
  recordEvent(world, { type: "grab", targetId: body.id, point });
  const moveTick = world.tick;
  recordEvent(world, { type: "move", point });
  for (let tick = 0; tick < 10; tick += 1) stepWorld(world);
  if (!(distance(body.position, point) < grabDistance * 0.5)) throw new Error("grabbed body does not close half the gap within 10 ticks");
  for (let tick = 0; tick < 50; tick += 1) stepWorld(world);
  if (!(distance(body.position, point) < grabDistance)) throw new Error("grabbed body does not move toward the point");
  if (body.position.x === point.x && body.position.y === point.y) throw new Error("grabbed body lands on the point");
  if (!world.grab) throw new Error("grab is missing after move");
  const releaseTick = world.tick;
  recordEvent(world, { type: "release" });
  if (world.grab) throw new Error("grab survives release");
  if (world.recordedEvents.length !== 3) throw new Error("recorded events do not hold the grab sequence");
  if (world.recordedEvents.map((event) => event.type).join(",") !== "grab,move,release") {
    throw new Error("recorded events are out of order");
  }
  const expectedTicks = [grabTick, moveTick, releaseTick];
  if (world.recordedEvents.some((event, index) => event.tick !== expectedTicks[index])) {
    throw new Error("a recorded event tick differs from the world tick at recording");
  }
  let rejected = false;
  try {
    recordEvent(world, { type: "move", point });
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("move with no grab does not throw");
  if (world.recordedEvents.length !== 3) throw new Error("a rejected event is recorded");
}

// Kind colors differ from each other and from body, background and floor colors.
{
  const colors = Object.values(KIND_COLORS);
  if (new Set(colors).size !== colors.length) throw new Error("kind colors are not pairwise different");
  for (const forbidden of ["#ececf2", "#232434", "#4a4c6b"]) {
    if (colors.includes(forbidden)) throw new Error(`a kind color equals ${forbidden}`);
  }
}

// Circle ids come from the world counter and increase in creation order.
{
  const world = createWorld(SEED, 960, 540);
  const ids = world.bodies.map((body) => body.id);
  if (new Set(ids).size !== ids.length) throw new Error(`opening body ids are not distinct: ${ids.join(", ")}`);
  if (new Set(world.particles.map((particle) => particle.id)).size !== world.particles.length) {
    throw new Error("opening particle ids are not distinct");
  }
  for (let index = 1; index < ids.length; index += 1) {
    if (!(ids[index] > ids[index - 1])) throw new Error(`opening body ids do not increase: ${ids.join(", ")}`);
  }
  for (const id of ids) {
    if (!(id < world.nextId)) throw new Error(`opening body id ${id} is not below nextId ${world.nextId}`);
  }
  const expectedId = world.nextId;
  const body = makeFallingCircle(world, { x: 100, y: 100 }, 10);
  if (body.id !== expectedId) throw new Error(`made circle id ${body.id} differs from expected id ${expectedId}`);
  if (world.nextId !== expectedId + 1) throw new Error(`nextId ${world.nextId} differs from expected ${expectedId + 1}`);
}

// A grabbed particle is pulled before integration in each substep, so its prior velocity is cleared before it can move the particle.
{
  const world = createWorld(SEED, 960, 540);
  const particle = world.particles.find((candidate) => !candidate.pinned);
  if (!particle) throw new Error("no unpinned particle for the grab order check");
  world.constraints = world.constraints.filter((constraint) => constraint.a !== particle && constraint.b !== particle);
  particle.position = { x: 100, y: 100 };
  particle.previous = { x: 90, y: 100 };
  world.settings.windX = 0;
  if (particle.kind !== "cloth") throw new Error(`grabbed particle kind ${particle.kind} differs from expected cloth`);
  recordEvent(world, { type: "grab", targetId: particle.id, point: { x: 200, y: 100 } });
  stepWorld(world);
  if (Math.abs(particle.position.x - 143.75) > 0.001) {
    throw new Error(`grab order check position ${particle.position.x} differs from expected 143.75`);
  }
}

// Recorded add and erase events add bodies and cloth and remove items with their constraints.
{
  const world = createWorld(SEED, 960, 540);
  const bodyCount = world.bodies.length;
  const nextId = world.nextId;
  recordEvent(world, { type: "addBody", point: { x: 700, y: 200 }, radius: 18 });
  if (world.bodies.length !== bodyCount + 1) throw new Error("addBody does not append one body");
  const addedBody = world.bodies[world.bodies.length - 1];
  if (addedBody.radius !== 18 || addedBody.id !== nextId) throw new Error("addBody body carries the wrong radius or id");
  if (addedBody.position.x !== 700 || addedBody.position.y !== 200) throw new Error("addBody body is not at the event point");
  const particleCount = world.particles.length;
  const constraintCount = world.constraints.length;
  recordEvent(world, { type: "addCloth", point: { x: 950, y: 530 } });
  if (world.particles.length !== particleCount + 40) throw new Error("addCloth does not append 40 particles");
  const addedParticles = world.particles.slice(particleCount);
  if (!addedParticles.every((particle) => particle.kind === "cloth")) throw new Error("addCloth particle kind differs from cloth");
  if (!addedParticles.every((particle) => particle.position.x >= 0 && particle.position.x <= world.width && particle.position.y >= 0 && particle.position.y <= world.height)) {
    throw new Error("addCloth particle is outside the world");
  }
  const addedConstraints = world.constraints.slice(constraintCount);
  if (addedConstraints.length === 0) throw new Error("addCloth adds no constraints");
  if (!addedConstraints.every((constraint) => addedParticles.includes(constraint.a) && addedParticles.includes(constraint.b))) {
    throw new Error("addCloth constraint references a particle outside the patch");
  }
  recordEvent(world, { type: "erase", targetId: addedBody.id });
  if (world.bodies.includes(addedBody)) throw new Error("erase does not remove the named body");
  const clothParticle = addedParticles.find((particle) => !particle.pinned);
  const constraintsBefore = world.constraints.length;
  recordEvent(world, { type: "erase", targetId: clothParticle.id });
  if (world.particles.includes(clothParticle)) throw new Error("erase does not remove the named particle");
  if (world.constraints.some((constraint) => constraint.a === clothParticle || constraint.b === clothParticle)) {
    throw new Error("erase leaves a constraint referencing the erased particle");
  }
  if (!(world.constraints.length < constraintsBefore)) throw new Error("erase does not remove referencing constraints");
  const grabbedBody = world.bodies[0];
  recordEvent(world, { type: "grab", targetId: grabbedBody.id, point: { ...grabbedBody.position } });
  recordEvent(world, { type: "erase", targetId: grabbedBody.id });
  if (world.grab) throw new Error("erase does not clear a grab on the erased item");
  let rejected = false;
  try {
    recordEvent(world, { type: "erase", targetId: 999999 });
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("erase with an unknown id does not throw");
}

// Camera conversion inverts screen to world, zoom keeps the center point fixed, and pan shifts only the offsets.
{
  const camera = createCamera();
  camera.scale = 2;
  camera.x = 10;
  camera.y = 20;
  const worldPoint = screenToWorld(camera, { x: 110, y: 120 });
  if (worldPoint.x !== 50 || worldPoint.y !== 50) throw new Error("screenToWorld does not invert the camera transform");
  const center = { x: 200, y: 150 };
  const before = screenToWorld(camera, center);
  zoomCamera(camera, 1.25, center);
  if (camera.scale !== 2.5) throw new Error("zoomCamera does not scale by the factor");
  const after = screenToWorld(camera, center);
  if (Math.abs(after.x - before.x) > 0.001 || Math.abs(after.y - before.y) > 0.001) {
    throw new Error("zoomCamera moves the world point under the center");
  }
  const clamped = createCamera();
  zoomCamera(clamped, 100, { x: 0, y: 0 });
  if (clamped.scale !== 4) throw new Error("zoomCamera does not clamp the scale");
  panCamera(clamped, 48, -48);
  if (clamped.x !== 48 || clamped.y !== -48 || clamped.scale !== 4) throw new Error("panCamera does not shift only the offsets");
}

// Resize clamps bodies by outline extents and particles inside the new bounds.
{
  const world = createWorld(SEED, 960, 540);
  makeFallingCircle(world, { x: 940, y: 520 }, 30);
  world.bodies[world.bodies.length - 1].velocity = { x: 5, y: 5 };
  world.grab = { target: world.bodies[0], point: { x: 900, y: 500 } };
  resizeWorld(world, 480, 270);
  if (world.width !== 480 || world.height !== 270) throw new Error("resizeWorld does not set the world size");
  const shiftedVelocity = world.bodies[world.bodies.length - 1].velocity;
  if (shiftedVelocity.x !== 0 || shiftedVelocity.y !== 0) throw new Error("resizeWorld does not zero velocity on both shifted axes");
  if (!world.grab || world.grab.point.x < 0 || world.grab.point.x > 480 || world.grab.point.y < 0 || world.grab.point.y > 270) {
    throw new Error("resizeWorld leaves the grab point outside the new bounds");
  }
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (outline.center.x - outline.radius < -0.001 || outline.center.x + outline.radius > 480.001) {
      throw new Error("resizeWorld leaves a body outside horizontally");
    }
    if (outline.center.y - outline.radius < -0.001 || outline.center.y + outline.radius > 270.001) {
      throw new Error("resizeWorld leaves a body outside vertically");
    }
  }
  for (const particle of world.particles) {
    if (particle.position.x < 0 || particle.position.x > 480 || particle.position.y < 0 || particle.position.y > 270) {
      throw new Error("resizeWorld leaves a particle outside the new bounds");
    }
    if (particle.previous.x < 0 || particle.previous.x > 480 || particle.previous.y < 0 || particle.previous.y > 270) {
      throw new Error("resizeWorld leaves a particle previous position outside the new bounds");
    }
  }
  const inside = createWorld(SEED, 960, 540);
  const positions = inside.bodies.map((body) => ({ ...body.position }));
  const particlePositions = inside.particles.map((particle) => ({ ...particle.position }));
  resizeWorld(inside, 960, 540);
  for (let index = 0; index < positions.length; index += 1) {
    if (inside.bodies[index].position.x !== positions[index].x || inside.bodies[index].position.y !== positions[index].y) {
      throw new Error("resizeWorld moves a body inside an unchanged world");
    }
  }
  for (let index = 0; index < particlePositions.length; index += 1) {
    if (inside.particles[index].position.x !== particlePositions[index].x || inside.particles[index].position.y !== particlePositions[index].y) {
      throw new Error("resizeWorld moves a particle inside an unchanged world");
    }
  }
}

// Trail recording holds at most 48 recent points per item and drops erased ids.
{
  const world = createWorld(SEED, 960, 540);
  const trails = createTrails();
  recordTrails(trails, world);
  for (let tick = 0; tick < 10; tick += 1) {
    stepWorld(world);
    recordTrails(trails, world);
  }
  const itemCount = world.particles.length + world.bodies.length;
  if (trails.byId.size !== itemCount) throw new Error("trail store does not hold one entry per particle and body");
  for (const points of trails.byId.values()) {
    if (points.length > 48) throw new Error("trail entry holds more than 48 points");
  }
  const body = world.bodies[0];
  const newest = trails.byId.get(body.id).at(-1);
  if (newest.x !== body.position.x || newest.y !== body.position.y) {
    throw new Error("newest trail point differs from the body position");
  }
  for (let tick = 0; tick < 30; tick += 1) {
    stepWorld(world);
    recordTrails(trails, world);
  }
  for (const points of trails.byId.values()) {
    if (points.length > 48) throw new Error("trail entry passes 48 points after further recording");
  }
  recordEvent(world, { type: "erase", targetId: body.id });
  recordTrails(trails, world);
  if (trails.byId.has(body.id)) throw new Error("trail store holds an erased body id");
}

// Keyboard activation applies the selected tool at a world point through a recorded event.
{
  const world = createWorld(SEED, 960, 540);
  const handlers = {};
  const canvas = {
    addEventListener(type, handler) { (handlers[type] ??= []).push(handler); },
    setPointerCapture() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 540 }; },
  };
  const tools = createPointerTools(canvas, () => world, () => createCamera());
  const bodyCount = world.bodies.length;
  tools.setTool("body");
  tools.activate({ x: 700, y: 200 });
  if (world.bodies.length !== bodyCount + 1) throw new Error("keyboard activation does not append one body");
  const event = world.recordedEvents.at(-1);
  if (event.type !== "addBody" || event.point.x !== 700 || event.point.y !== 200 || event.radius !== 18) {
    throw new Error("keyboard activation records the wrong addBody event");
  }
  const addedBody = world.bodies.at(-1);
  tools.setTool("erase");
  tools.activate({ x: addedBody.position.x, y: addedBody.position.y });
  if (world.bodies.length !== bodyCount) throw new Error("keyboard erase does not remove the added body");
  tools.setTool("drag");
  const grabPoint = { ...world.bodies[0].position };
  const eventCountBeforeDrag = world.recordedEvents.length;
  for (const handler of handlers.pointerdown) handler({ pointerId: 7, clientX: grabPoint.x, clientY: grabPoint.y });
  if (!world.grab) throw new Error("pointerdown with pointer 7 does not start a grab");
  const grabbedPoint = { ...world.grab.point };
  for (const handler of handlers.pointermove) handler({ pointerId: 9, clientX: grabPoint.x + 120, clientY: grabPoint.y + 80 });
  if (world.grab.point.x !== grabbedPoint.x || world.grab.point.y !== grabbedPoint.y) {
    throw new Error("pointermove from another pointer steers the drag");
  }
  for (const handler of handlers.pointerup) handler({ pointerId: 9 });
  if (!world.grab) throw new Error("pointerup from another pointer releases the drag");
  tools.cancelDrag();
  for (const handler of handlers.pointermove) handler({ pointerId: 7, clientX: grabPoint.x + 120, clientY: grabPoint.y + 80 });
  for (const handler of handlers.pointerup) handler({ pointerId: 7 });
  if (world.recordedEvents.length !== eventCountBeforeDrag + 1) {
    throw new Error("cancelDrag records an event or a later pointer records an event");
  }
}

const roundTripWorld = createWorld(SEED, 960, 540);
clothDrape.build(roundTripWorld);
for (let tick = 0; tick < 30; tick += 1) stepWorld(roundTripWorld);
roundTripWorld.settings.windX = 7;
const savedScenario = serializeWorld(roundTripWorld, true);
const savedData = JSON.parse(JSON.stringify(savedScenario));
const restoredWorld = deserializeWorld(savedData, 960, 540);
if (!Array.isArray(restoredWorld.recordedEvents) || restoredWorld.recordedEvents.length !== 0) {
  throw new Error(`restored world recordedEvents is not an empty array: ${String(restoredWorld.recordedEvents)}`);
}
if (restoredWorld.tick !== roundTripWorld.tick) throw new Error("restored tick differs from saved tick");
if (JSON.stringify(restoredWorld.settings) !== JSON.stringify(roundTripWorld.settings)) {
  throw new Error("restored settings differ from saved settings");
}
if (savedData.paused !== true) throw new Error("paused state does not survive the JSON round trip that feeds the load");
if (restoredWorld.particles.length !== roundTripWorld.particles.length) {
  throw new Error("restored particle count differs from saved particle count");
}
const withKnownPreset = deserializeWorld({ ...savedData, preset: "Stack Corner" }, 960, 540);
if (
  withKnownPreset.tick !== savedData.tick ||
  withKnownPreset.particles.length !== savedData.particles.length
) {
  throw new Error("a saved scenario with a known preset field restores a different tick or particle count");
}
const withUnknownPreset = deserializeWorld({ ...savedData, preset: "No Such Preset" }, 960, 540);
if (
  withUnknownPreset.tick !== savedData.tick ||
  withUnknownPreset.particles.length !== savedData.particles.length
) {
  throw new Error("a saved scenario with an unknown preset field restores a different tick or particle count");
}
for (let index = 0; index < roundTripWorld.particles.length; index += 1) {
  const savedParticle = roundTripWorld.particles[index];
  const restoredParticle = restoredWorld.particles[index];
  if (
    JSON.stringify(restoredParticle.position) !== JSON.stringify(savedParticle.position) ||
    JSON.stringify(restoredParticle.previous) !== JSON.stringify(savedParticle.previous) ||
    restoredParticle.pinned !== savedParticle.pinned
  ) {
    throw new Error(`restored particle ${index} differs from saved particle`);
  }
}
if (restoredWorld.bodies.length !== roundTripWorld.bodies.length) {
  throw new Error("restored body count differs from saved body count");
}
for (let index = 0; index < roundTripWorld.bodies.length; index += 1) {
  const savedBody = roundTripWorld.bodies[index];
  const restoredBody = restoredWorld.bodies[index];
  if (
    restoredBody.kind !== savedBody.kind ||
    JSON.stringify(restoredBody.position) !== JSON.stringify(savedBody.position) ||
    JSON.stringify(restoredBody.velocity) !== JSON.stringify(savedBody.velocity) ||
    restoredBody.radius !== savedBody.radius ||
    restoredBody.id !== savedBody.id ||
    restoredBody.density !== savedBody.density ||
    restoredBody.material !== savedBody.material ||
    restoredBody.sleeping !== savedBody.sleeping ||
    restoredWorld.nextId !== savedData.nextId
  ) {
    throw new Error(`restored body ${index} differs from saved body`);
  }
}
if (restoredWorld.constraints.length !== savedScenario.constraints.length) {
  throw new Error("restored constraint count differs from saved constraint count");
}
for (let index = 0; index < savedScenario.constraints.length; index += 1) {
  const savedConstraint = savedScenario.constraints[index];
  const restoredConstraint = restoredWorld.constraints[index];
  if (
    restoredConstraint.rest !== savedConstraint.rest ||
    restoredConstraint.a !== restoredWorld.particles.find((particle) => particle.id === savedConstraint.a) ||
    restoredConstraint.b !== restoredWorld.particles.find((particle) => particle.id === savedConstraint.b)
  ) {
    throw new Error(`restored constraint ${index} differs from saved constraint`);
  }
}
let wrongVersionThrew = false;
try {
  deserializeWorld({ ...savedScenario, version: 1 }, 960, 540);
} catch {
  wrongVersionThrew = true;
}
if (!wrongVersionThrew) throw new Error("deserializeWorld accepts a wrong version");
const brokenShape = { ...savedScenario };
delete brokenShape.particles;
let brokenShapeThrew = false;
try {
  deserializeWorld(brokenShape, 960, 540);
} catch {
  brokenShapeThrew = true;
}
if (!brokenShapeThrew) throw new Error("deserializeWorld accepts a broken shape");
const eventWorld = createWorld(SEED, 960, 540);
clothDrape.build(eventWorld);
const eventTarget = eventWorld.particles.find((particle) => particle.pinned === true);
const targetId = eventTarget.id;
for (let tick = 0; tick < 5; tick += 1) stepWorld(eventWorld);
recordEvent(eventWorld, { type: "unpin", targetId });
if (eventTarget.pinned !== false) throw new Error("recorded unpin event does not release the pin");
if (eventWorld.recordedEvents.length !== 1) throw new Error("recorded unpin event count is not one");
const unpinEvent = eventWorld.recordedEvents[0];
if (unpinEvent.type !== "unpin" || unpinEvent.tick !== 5 || unpinEvent.targetId !== targetId) {
  throw new Error("recorded unpin event does not carry its type, tick and targetId");
}
for (let tick = 5; tick < 20; tick += 1) stepWorld(eventWorld);
recordEvent(eventWorld, { type: "pin", targetId });
if (eventTarget.pinned !== true) throw new Error("recorded pin event does not pin the particle");
if (eventWorld.recordedEvents.length !== 2) throw new Error("recorded pin event count is not two");
let unknownTargetThrew = false;
try {
  recordEvent(eventWorld, { type: "pin", targetId: -1 });
} catch {
  unknownTargetThrew = true;
}
if (!unknownTargetThrew) throw new Error("recordEvent accepts an unknown targetId");
if (eventWorld.recordedEvents.length !== 2) throw new Error("a rejected event enters recordedEvents");
let unknownTypeThrew = false;
try {
  applyEvent(eventWorld, { type: "grab", tick: 20, targetId });
} catch {
  unknownTypeThrew = true;
}
if (!unknownTypeThrew) throw new Error("applyEvent accepts an unknown event type");
let badTickThrew = false;
try {
  applyEvent(eventWorld, { type: "pin", tick: -1, targetId });
} catch {
  badTickThrew = true;
}
if (!badTickThrew) throw new Error("applyEvent accepts a bad tick");
let missingTargetThrew = false;
try {
  applyEvent(eventWorld, { type: "pin", tick: 20 });
} catch {
  missingTargetThrew = true;
}
if (!missingTargetThrew) throw new Error("applyEvent accepts a pin event without a targetId");
const restoredParticleZeroPinned = restoredWorld.particles[0].pinned;
let missingTargetRestoredThrew = false;
try {
  applyEvent(restoredWorld, { type: "pin", tick: 20 });
} catch {
  missingTargetRestoredThrew = true;
}
if (!missingTargetRestoredThrew) throw new Error("applyEvent accepts a pin event without a targetId on a restored world");
if (restoredWorld.particles[0].pinned !== restoredParticleZeroPinned) {
  throw new Error("applyEvent without a targetId pins particle 0 of a restored world");
}
const replayWorld = createWorld(SEED, 960, 540);
clothDrape.build(replayWorld);
const replayTarget = replayWorld.particles.find((particle) => particle.pinned === true);
const replayTargetId = replayTarget.id;
for (let tick = 0; tick < 5; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "unpin", targetId: replayTargetId });
for (let tick = 5; tick < 20; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "pin", targetId: replayTargetId });
for (let tick = 20; tick < 60; tick += 1) stepWorld(replayWorld);
const recordEvents = [...replayWorld.recordedEvents];
const expected = snapshot(replayWorld);
const replayed = replayScenario(
  { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: recordEvents },
  60,
);
if (
  replayed.tick !== 60 ||
  JSON.stringify(snapshot(replayed)) !== JSON.stringify(expected) ||
  replayed.recordedEvents.length !== recordEvents.length ||
  JSON.stringify(replayed.recordedEvents) !== JSON.stringify(recordEvents) ||
  replayed.particles.find((particle) => particle.id === replayTargetId).pinned !== true
) {
  throw new Error("replay does not reproduce positions at the checked tick, recorded events or end pin state");
}
recordEvent(replayWorld, { type: "unpin", targetId: replayTargetId });
const expectedAtTarget = snapshot(replayWorld);
const replayedAtTarget = replayScenario(
  { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [...replayWorld.recordedEvents] },
  60,
);
if (
  JSON.stringify(replayedAtTarget.recordedEvents) !== JSON.stringify(replayWorld.recordedEvents) ||
  replayedAtTarget.particles.find((particle) => particle.id === replayTargetId).pinned !== false ||
  JSON.stringify(snapshot(replayedAtTarget)) !== JSON.stringify(expectedAtTarget)
) {
  throw new Error("replay does not apply an event stamped at the target tick");
}
let pastTargetThrew = false;
try {
  replayScenario(
    { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [{ type: "unpin", tick: 61, targetId: replayTargetId }] },
    60,
  );
} catch {
  pastTargetThrew = true;
}
if (!pastTargetThrew) throw new Error("replayScenario accepts an event past the target tick");
let malformedEntryThrew = false;
try {
  replayScenario(
    { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [null] },
    60,
  );
} catch {
  malformedEntryThrew = true;
}
if (!malformedEntryThrew) throw new Error("replayScenario accepts a non-object event entry");
let unknownPresetThrew = false;
try {
  replayScenario({ seed: SEED, preset: "No Such Preset", width: 960, height: 540, events: [] }, 60);
} catch {
  unknownPresetThrew = true;
}
if (!unknownPresetThrew) throw new Error("replayScenario accepts an unknown preset");
let unknownReplayTargetThrew = false;
try {
  applyEvent(replayed, { type: "pin", tick: 60, targetId: -1 });
} catch {
  unknownReplayTargetThrew = true;
}
if (!unknownReplayTargetThrew) throw new Error("applyEvent accepts an unknown replay targetId");
// The blocks below check clock batching, the catch-up cap, the rolling mean
// and the accessible names of the controls in index.html.
const batchedA = createWorld(SEED, 960, 540);
const batchedB = createWorld(SEED, 960, 540);
const clockA = { accumulator: 0 };
const clockB = { accumulator: 0 };
for (let frame = 0; frame < 120; frame += 1) {
  advanceClock(clockA, FIXED_DT, () => stepWorld(batchedA));
}
for (let frame = 0; frame < 60; frame += 1) {
  advanceClock(clockB, 2 * FIXED_DT, () => stepWorld(batchedB));
}
if (batchedA.tick !== 120 || batchedB.tick !== 120) {
  throw new Error(`batched ticks differ: ${batchedA.tick} and ${batchedB.tick}`);
}
const snapA = snapshot(batchedA);
const snapB = snapshot(batchedB);
for (let index = 0; index < snapA.particles.length; index += 1) {
  if (JSON.stringify(snapA.particles[index]) !== JSON.stringify(snapB.particles[index])) {
    throw new Error(`particle ${index} differs between batchings at tick ${batchedA.tick}`);
  }
}
for (let index = 0; index < snapA.bodies.length; index += 1) {
  if (JSON.stringify(snapA.bodies[index]) !== JSON.stringify(snapB.bodies[index])) {
    throw new Error(`body ${index} differs between batchings at tick ${batchedA.tick}`);
  }
}

const capClock = { accumulator: 0 };
let capTicks = 0;
const capRan = advanceClock(capClock, 0.25, () => {
  capTicks += 1;
});
if (capRan !== MAX_CATCHUP_TICKS || capTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`catch-up cap ran ${capTicks} ticks, expected ${MAX_CATCHUP_TICKS}`);
}
if (!(capClock.accumulator < FIXED_DT)) {
  throw new Error("catch-up cap kept leftover time at or above one tick");
}

const stats = { stepMs: 0, samples: [] };
for (let sample = 0; sample < 60; sample += 1) recordStepMs(stats, 1);
if (stats.stepMs !== 1 || stats.samples.length !== 60) {
  throw new Error("rolling mean differs after 60 samples of 1 ms");
}
recordStepMs(stats, 61);
if (stats.samples.length !== 60 || Math.abs(stats.stepMs - 2) > 1e-9) {
  throw new Error(`rolling mean after dropping a sample is ${stats.stepMs}, expected 2`);
}
const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
let controlCount = 0;
for (const match of html.matchAll(/<(button|select|input)\b([^>]*)>/g)) {
  controlCount += 1;
  const [, tag, attributes] = match;
  const label = attributes.match(/aria-label\s*=\s*"([^"]*)"/)?.[1]?.trim() ?? "";
  if (label) continue;
  const controlId = attributes.match(/\bid\s*=\s*"([^"]*)"/)?.[1]?.trim() ?? "";
  if (controlId && html.includes(`<label for="${controlId}">`)) continue;
  if (tag === "button") {
    const textStart = match.index + match[0].length;
    const textEnd = html.indexOf("</button>", textStart);
    const text = textEnd === -1 ? "" : html.slice(textStart, textEnd).trim();
    if (text) continue;
  }
  throw new Error(`control ${tag} has no accessible name`);
}
if (controlCount === 0) {
  throw new Error("accessible name check found no control");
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
  applyEvent(pinned, { tick: 0, type: "unknown", targetId: loose.id });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");
console.log("ok");
