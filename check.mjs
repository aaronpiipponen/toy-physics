// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, the clock and the accessible names.
// The clock and accessible-name blocks are independent of the opening-state blocks.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, deserializeWorld, resizeWorld, serializeWorld, stepWorld, FIXED_DT, SEED, SUBSTEPS } from "./js/world.js";
import { PRESETS, replayScenario } from "./js/scenarios.js";
import { MAX_CATCHUP_TICKS, advanceClock, recordStepMs } from "./js/clock.js";
import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygon, stepRigidBodies } from "./js/bodies.js";
import { candidatePairs, findContacts, solveContacts } from "./js/collision.js";
import { applyEvent, recordEvent } from "./js/events.js";
import { createCamera, createPointerTools, nearestGrabbable, outlineContains, panCamera, screenToWorld, zoomCamera } from "./js/interaction.js";
import { KIND_COLORS, createTrails, recordTrails } from "./js/render.js";
import { distance, length } from "./js/vec2.js";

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
const openingTickZero = first.particles.map((particle) => ({ ...particle.position }));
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
// The assertion blocks in this region are independent and merge-ready.
// Each block reads only the opening worlds it captures or builds, and
// keeps its own internal order.
// Opening particle ids are distinct, increasing in creation order, and below nextId.
{
  const world = createWorld(SEED, 960, 540);
  const ids = world.particles.map((particle) => particle.id);
  if (new Set(ids).size !== ids.length) throw new Error(`opening particle ids are not distinct: ${ids.join(", ")}`);
  for (let index = 1; index < ids.length; index += 1) {
    if (!(ids[index] > ids[index - 1])) throw new Error(`opening particle ids do not increase: ${ids.join(", ")}`);
  }
  for (const id of ids) {
    if (!(id < world.nextId)) throw new Error(`opening particle id ${id} is not below nextId ${world.nextId}`);
  }
  const softId = world.nextId;
  const soft = makeSoftBody(world, { x: 100, y: 100 }, 10, 3);
  if (soft[0].id !== softId) throw new Error(`made soft particle id ${soft[0].id} differs from expected id ${softId}`);
  const ropeId = world.nextId;
  const rope = makeRope(world, { x: 200, y: 100 }, 2, 10, true);
  if (rope[0].id !== ropeId) throw new Error(`made rope particle id ${rope[0].id} differs from expected id ${ropeId}`);
}
const softParticles = first.particles.filter((particle) => particle.kind === "soft");
if (softParticles.length !== 10) {
  throw new Error(`soft particle count ${softParticles.length} differs from expected count 10`);
}
const ropeParticles = first.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length !== 8) {
  throw new Error(`rope particle count ${ropeParticles.length} differs from expected count 8`);
}
const pinnedRopeParticles = ropeParticles.filter((particle) => particle.pinned);
if (pinnedRopeParticles.length !== 1) {
  throw new Error(`pinned rope particle count ${pinnedRopeParticles.length} differs from expected count 1`);
}
if (first.constraints.length !== 193) {
  throw new Error(`opening constraint count ${first.constraints.length} differs from expected count 193`);
}
if (first.particles.length !== 118) {
  throw new Error(`opening particle count ${first.particles.length} differs from expected count 118`);
}
const firstSoft = softParticles[0];
const lastSoft = softParticles[softParticles.length - 1];
const closingConstraint = first.constraints.some(
  (constraint) =>
    (constraint.a === firstSoft && constraint.b === lastSoft) ||
    (constraint.a === lastSoft && constraint.b === firstSoft),
);
if (!closingConstraint) {
  throw new Error("soft particles first and last carry no closing constraint");
}
for (let index = 0; index < first.particles.length; index += 1) {
  if (!first.particles[index].pinned) continue;
  if (JSON.stringify(first.particles[index].position) !== JSON.stringify(openingTickZero[index])) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const dx = constraint.b.position.x - constraint.a.position.x;
  const dy = constraint.b.position.y - constraint.a.position.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} differs from rest length ${constraint.rest} by more than 2 pixels`);
  }
}
const overridden = createWorld(SEED, 960, 540);
const beforeOverride = overridden.particles.map((particle) => ({ ...particle.position }));
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.windX = 0;
stepWorld(overridden);
if (overridden.settings.gravityY !== first.settings.gravityY) {
  throw new Error("cloth gravity override changed the world gravity value");
}
for (let index = 0; index < overridden.particles.length; index += 1) {
  const particle = overridden.particles[index];
  if (particle.kind !== "cloth") continue;
  if (JSON.stringify(particle.position) !== JSON.stringify(beforeOverride[index])) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
  }
}
{
  const dampingWorld = createWorld(SEED, 960, 540);
  dampingWorld.settings.kinds = { cloth: { gravityY: 0, damping: 0 } };
  dampingWorld.settings.windX = 0;
  const dampingTarget = dampingWorld.particles.find((particle) => particle.kind === "cloth" && particle.pinned === false);
  const dampingX = dampingTarget.position.x;
  const dampingY = dampingTarget.position.y;
  dampingTarget.previous.x = dampingX - 10;
  dampingTarget.previous.y = dampingY;
  stepWorld(dampingWorld);
  if (dampingTarget.position.x !== dampingX || dampingTarget.position.y !== dampingY) {
    throw new Error(`cloth particle with a zero damping override moved from ${dampingX}, ${dampingY} to ${dampingTarget.position.x}, ${dampingTarget.position.y}`);
  }
}
{
  const windWorld = createWorld(SEED, 960, 540);
  windWorld.settings.gravityY = 0;
  windWorld.settings.windX = 120;
  const windTarget = windWorld.particles.find((particle) => particle.pinned === false);
  windWorld.constraints = windWorld.constraints.filter((constraint) => constraint.a !== windTarget && constraint.b !== windTarget);
  const windXBefore = windTarget.position.x;
  stepWorld(windWorld);
  if (!(windTarget.position.x > windXBefore)) {
    throw new Error(`free particle position.x ${windTarget.position.x} did not pass wind start ${windXBefore} under positive windX 120`);
  }
}
{
  const clampWorld = createWorld(SEED, 960, 540);
  clampWorld.settings.windX = 0;
  const clampTarget = clampWorld.particles.find((particle) => particle.pinned === false);
  clampWorld.constraints = clampWorld.constraints.filter((constraint) => constraint.a !== clampTarget && constraint.b !== clampTarget);
  clampTarget.position.x = clampWorld.width + 50;
  clampTarget.position.y = clampWorld.height + 50;
  clampTarget.previous.x = clampTarget.position.x;
  clampTarget.previous.y = clampTarget.position.y;
  stepWorld(clampWorld);
  if (clampTarget.position.x !== clampWorld.width || clampTarget.position.y !== clampWorld.height || clampTarget.previous.x !== clampWorld.width || clampTarget.previous.y !== clampWorld.height) {
    throw new Error(`particle beyond the right wall and floor clamped to ${clampTarget.position.x}, ${clampTarget.position.y} differs from expected ${clampWorld.width}, ${clampWorld.height}`);
  }
  clampTarget.position.x = -50;
  clampTarget.position.y = 100;
  clampTarget.previous.x = clampTarget.position.x;
  clampTarget.previous.y = clampTarget.position.y;
  stepWorld(clampWorld);
  if (clampTarget.position.x !== 0 || clampTarget.previous.x !== 0) {
    throw new Error(`particle beyond the left wall clamped to ${clampTarget.position.x} differs from expected 0`);
  }
}
{
  const torn = createWorld(SEED, 960, 540);
  const ropeParticlesInTorn = torn.particles.filter((particle) => particle.kind === "rope");
  const tornParticle = ropeParticlesInTorn[ropeParticlesInTorn.length - 1];
  const tornCount = torn.constraints.length;
  tornParticle.position.x += 200;
  tornParticle.previous.x = tornParticle.position.x;
  stepWorld(torn);
  const tornRemaining = torn.constraints.some(
    (constraint) => constraint.a === tornParticle || constraint.b === tornParticle,
  );
  if (tornRemaining || torn.constraints.length !== tornCount - 1) {
    throw new Error(`torn constraint count ${torn.constraints.length} differs from expected count ${tornCount - 1} or a torn constraint remains`);
  }
}
{
  const pinWorld = createWorld(SEED, 960, 540);
  const pinParticleTarget = pinWorld.particles.find((particle) => particle.kind === "rope" && particle.pinned === false);
  const pinX = pinParticleTarget.position.x;
  const pinY = pinParticleTarget.position.y;
  pinParticle(pinWorld, pinParticleTarget);
  stepWorld(pinWorld);
  if (pinParticleTarget.position.x !== pinX || pinParticleTarget.position.y !== pinY) {
    throw new Error(`pinned particle moved from ${pinX}, ${pinY} to ${pinParticleTarget.position.x}, ${pinParticleTarget.position.y}`);
  }
  unpinParticle(pinWorld, pinParticleTarget);
  stepWorld(pinWorld);
  if (pinParticleTarget.position.y === pinY) {
    throw new Error(`unpinned particle position.y equals the recorded value ${pinY}`);
  }
}
{
  const ropeSwingWorld = createWorld(SEED, 960, 540);
  const ropeSwingParticles = ropeSwingWorld.particles.filter((particle) => particle.kind === "rope");
  const ropeSwingPinned = ropeSwingParticles.find((particle) => particle.pinned);
  const ropeSwingPinnedX = ropeSwingPinned.position.x;
  const ropeSwingPinnedY = ropeSwingPinned.position.y;
  const ropeSwingFree = ropeSwingParticles[ropeSwingParticles.length - 1];
  let ropeSwingMinX = Infinity;
  let ropeSwingMaxX = -Infinity;
  for (let tick = 0; tick < 1200; tick += 1) {
    stepWorld(ropeSwingWorld);
    if (ropeSwingWorld.tick > 600) {
      ropeSwingMinX = Math.min(ropeSwingMinX, ropeSwingFree.position.x);
      ropeSwingMaxX = Math.max(ropeSwingMaxX, ropeSwingFree.position.x);
    }
  }
  const ropeSwingRange = ropeSwingMaxX - ropeSwingMinX;
  if (!(ropeSwingRange > 20)) {
    throw new Error(`rope free end x range ${ropeSwingRange} over ticks 600 to 1200 does not pass 20 pixels`);
  }
  if (ropeSwingPinned.position.x !== ropeSwingPinnedX || ropeSwingPinned.position.y !== ropeSwingPinnedY) {
    throw new Error(`pinned rope particle moved from ${ropeSwingPinnedX}, ${ropeSwingPinnedY} to ${ropeSwingPinned.position.x}, ${ropeSwingPinned.position.y}`);
  }
  for (let index = 0; index + 1 < ropeSwingParticles.length; index += 1) {
    const a = ropeSwingParticles[index];
    const b = ropeSwingParticles[index + 1];
    const present = ropeSwingWorld.constraints.some(
      (constraint) => (constraint.a === a && constraint.b === b) || (constraint.a === b && constraint.b === a),
    );
    if (!present) throw new Error(`rope constraint between particles ${index} and ${index + 1} is missing at tick ${ropeSwingWorld.tick}`);
  }
}
{
  const softShapeWorld = createWorld(SEED, 960, 540);
  const softShapeParticles = softShapeWorld.particles.filter((particle) => particle.kind === "soft");
  for (let tick = 0; tick < 1200; tick += 1) stepWorld(softShapeWorld);
  let softMinY = Infinity;
  let softMaxY = -Infinity;
  for (const particle of softShapeParticles) {
    softMinY = Math.min(softMinY, particle.position.y);
    softMaxY = Math.max(softMaxY, particle.position.y);
  }
  const softHeight = softMaxY - softMinY;
  if (!(softHeight > 60)) {
    throw new Error(`soft loop height ${softHeight} pixels at tick 1200 does not pass 60 pixels`);
  }
  let softAreaSum = 0;
  for (let index = 0; index < softShapeParticles.length; index += 1) {
    const a = softShapeParticles[index];
    const b = softShapeParticles[(index + 1) % softShapeParticles.length];
    softAreaSum += a.position.x * b.position.y - b.position.x * a.position.y;
  }
  const softArea = Math.abs(softAreaSum) / 2;
  if (!(softArea > 3000)) {
    throw new Error(`soft loop polygon area ${softArea} pixels at tick 1200 does not pass 3000 pixels`);
  }
  if (!(softMinY < 500)) {
    throw new Error(`soft loop minimum y ${softMinY} pixels at tick 1200 does not stay below 500 pixels`);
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
  tools.activate({ x: 480, y: 270 });
  if (world.bodies.length !== bodyCount + 1) throw new Error("keyboard activation does not append one body");
  const event = world.recordedEvents.at(-1);
  if (event.type !== "addBody" || event.point.x !== 480 || event.point.y !== 270 || event.radius !== 18) {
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
const phoneWorld = createWorld(SEED, 390, 844);
const phoneStartY = phoneWorld.bodies.map((body) => body.position.y);
for (let index = 0; index < phoneWorld.bodies.length; index += 1) {
  const body = phoneWorld.bodies[index];
  if (body.position.x - body.radius < 0 || body.position.x + body.radius > 390
    || body.position.y - body.radius < 0 || body.position.y + body.radius > 844) {
    throw new Error(`phone body ${index} outline ${body.position.x - body.radius},${body.position.y - body.radius} to ${body.position.x + body.radius},${body.position.y + body.radius} lies outside the 390 by 844 world`);
  }
}
for (let index = 0; index < phoneWorld.particles.length; index += 1) {
  const particle = phoneWorld.particles[index];
  if (particle.position.x < 0 || particle.position.x > 390) {
    throw new Error(`phone particle ${index} position.x ${particle.position.x} lies outside 0 to 390`);
  }
}
for (let tick = 0; tick < 30; tick += 1) stepWorld(phoneWorld);
for (let index = 0; index < phoneWorld.bodies.length; index += 1) {
  const body = phoneWorld.bodies[index];
  if (!(body.position.y > phoneStartY[index])) {
    throw new Error(`phone body ${index} position.y ${body.position.y} is not below its tick 0 value ${phoneStartY[index]} after 30 ticks`);
  }
  if (!(body.position.y < 844 - body.radius)) {
    throw new Error(`phone body ${index} position.y ${body.position.y} is at rest on the floor after 30 ticks`);
  }
}
const firstBody = first.bodies[0];
const expectedMass = Math.PI * firstBody.radius * firstBody.radius;
if (firstBody.angle !== 0 || firstBody.angularVelocity !== 0) {
  throw new Error(`body angle ${firstBody.angle} and angular velocity ${firstBody.angularVelocity} are not zero`);
}
if (firstBody.mass !== expectedMass) {
  throw new Error(`body mass ${firstBody.mass} does not equal ${expectedMass}`);
}
if (firstBody.inertia !== 0.5 * expectedMass * firstBody.radius * firstBody.radius) {
  throw new Error(`body inertia ${firstBody.inertia} does not equal ${0.5 * expectedMass * firstBody.radius * firstBody.radius}`);
}
for (let index = 0; index < first.bodies.length; index += 1) {
  const body = first.bodies[index];
  if (index > 0 && body.id !== first.bodies[index - 1].id + 1) {
    throw new Error(`body ${index} id ${body.id} does not follow id ${first.bodies[index - 1].id} by one`);
  }
  if (first.bodies.slice(0, index).some((other) => other.id === body.id)) {
    throw new Error(`body ${index} id ${body.id} repeats an earlier body id`);
  }
}
const lastBody = first.bodies[first.bodies.length - 1];
if (first.nextId !== lastBody.id + 1) {
  throw new Error(`world nextId ${first.nextId} does not equal last body id ${lastBody.id} plus one`);
}
const rigidIdWorld = createWorld(SEED, 960, 540);
const expectedId = rigidIdWorld.nextId;
const madeBody = makeFallingCircle(rigidIdWorld, { x: 100, y: 100 }, 10);
if (madeBody.id !== expectedId) {
  throw new Error(`made body id ${madeBody.id} does not equal ${expectedId}`);
}
if (rigidIdWorld.nextId !== expectedId + 1) {
  throw new Error(`world nextId ${rigidIdWorld.nextId} does not equal made body id ${madeBody.id} plus one`);
}
const contactWorld = createWorld(SEED, 960, 540);
const contactBody = contactWorld.bodies[0];
contactBody.position.y = contactWorld.height - contactBody.radius;
contactBody.velocity = { x: 100, y: 100 };
stepRigidBodies(contactWorld, FIXED_DT / SUBSTEPS);
if (!(contactBody.velocity.y < 0 && Math.abs(Math.abs(contactBody.velocity.y) - 100 * 0.2) <= 2)) {
  throw new Error(`floor restitution produced velocity.y ${contactBody.velocity.y}, expected a negative value near ${-100 * 0.2}`);
}
if (Math.abs(contactBody.velocity.x - 100 * 0.99 * 0.6) > 2) {
  throw new Error(`floor friction produced velocity.x ${contactBody.velocity.x}, expected a value near ${100 * 0.99 * 0.6}`);
}
const angleWorld = createWorld(SEED, 960, 540);
const angleBody = angleWorld.bodies[0];
angleBody.angle = 0.25;
angleBody.angularVelocity = 2;
angleBody.position = { x: 480, y: 100 };
stepRigidBodies(angleWorld, FIXED_DT / SUBSTEPS);
const expectedAngle = 0.25 + 2 * (FIXED_DT / SUBSTEPS);
if (Math.abs(angleBody.angle - expectedAngle) > 0.001) {
  throw new Error(`angle advance produced angle ${angleBody.angle}, expected a value near ${expectedAngle}`);
}
const densityWorld = createWorld(SEED, 960, 540);
const expectedDensityId = densityWorld.nextId;
const densityBody = makeFallingCircle(densityWorld, { x: 100, y: 100 }, 10, 2);
if (densityBody.id !== expectedDensityId) {
  throw new Error(`density body id ${densityBody.id} does not equal ${expectedDensityId}`);
}
if (densityBody.density !== 2) {
  throw new Error(`density body density ${densityBody.density} does not equal 2`);
}
if (densityBody.material !== "default") {
  throw new Error(`density body material ${densityBody.material} does not equal default`);
}
const expectedDensityMass = 2 * Math.PI * 10 * 10;
if (densityBody.mass !== expectedDensityMass) {
  throw new Error(`density body mass ${densityBody.mass} does not equal ${expectedDensityMass}`);
}
if (densityBody.inertia !== 0.5 * densityBody.mass * 10 * 10) {
  throw new Error(`density body inertia ${densityBody.inertia} does not equal ${0.5 * densityBody.mass * 10 * 10}`);
}
const wallWorld = createWorld(SEED, 960, 540);
const wallBody = wallWorld.bodies[0];
wallBody.position = { x: wallBody.radius + 1, y: 100 };
wallBody.velocity = { x: -300, y: 0 };
stepWorld(wallWorld);
if (wallBody.position.x < wallBody.radius) {
  throw new Error(`side wall contact produced position.x ${wallBody.position.x}, expected at least radius ${wallBody.radius}`);
}
if (!(wallBody.velocity.x > 0)) {
  throw new Error(`side wall contact produced velocity.x ${wallBody.velocity.x}, expected a positive value`);
}
const rightWallWorld = createWorld(SEED, 960, 540);
const rightWallBody = rightWallWorld.bodies[0];
rightWallBody.position = { x: rightWallWorld.width - rightWallBody.radius - 1, y: 100 };
rightWallBody.velocity = { x: 300, y: 0 };
stepWorld(rightWallWorld);
if (!(rightWallBody.position.x <= rightWallWorld.width - rightWallBody.radius)) {
  throw new Error(`right wall contact produced position.x ${rightWallBody.position.x}, expected at most ${rightWallWorld.width - rightWallBody.radius}`);
}
if (!(rightWallBody.velocity.x < 0)) {
  throw new Error(`right wall contact produced velocity.x ${rightWallBody.velocity.x}, expected a negative value`);
}
const polygonWorld = createWorld(SEED, 960, 540);
const expectedPolygonId = polygonWorld.nextId;
const squarePoints = [{ x: -10, y: -10 }, { x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 }];
const polygonBody = makePolygon(polygonWorld, { x: 100, y: 100 }, squarePoints, 2);
if (polygonBody.id !== expectedPolygonId) {
  throw new Error(`polygon body id ${polygonBody.id} does not equal ${expectedPolygonId}`);
}
if (polygonBody.mass !== 2 * 400) {
  throw new Error(`polygon body mass ${polygonBody.mass} does not equal ${2 * 400}`);
}
const expectedPolygonInertia = 2 * (160000 + 160000) / 12;
if (polygonBody.inertia !== expectedPolygonInertia) {
  throw new Error(`polygon body inertia ${polygonBody.inertia} does not equal ${expectedPolygonInertia}`);
}
polygonBody.angle = Math.PI / 2;
const rotatedPoint = bodyOutline(polygonBody).points[0];
if (Math.abs(rotatedPoint.x - 110) > 0.001 || Math.abs(rotatedPoint.y - 90) > 0.001) {
  throw new Error(`rotated outline point ${rotatedPoint.x},${rotatedPoint.y} does not equal 110,90`);
}
const grrigidIdWorld = createWorld(SEED, 960, 540);
const grid = [];
for (let row = 0; row < 15; row += 1) {
  for (let col = 0; col < 15; col += 1) {
    grid.push(makeFallingCircle(grrigidIdWorld, { x: 64 + 128 * col, y: 64 + 128 * row }, 10));
  }
}
if (candidatePairs(grid).length !== 0) {
  throw new Error(`grid candidate pairs ${candidatePairs(grid).length} does not equal 0`);
}
const neighbor = makeFallingCircle(grrigidIdWorld, { x: 74, y: 64 }, 10);
const neighborPairs = candidatePairs([...grid, neighbor]);
if (neighborPairs.length !== 1 || neighborPairs[0][0] !== grid[0] || neighborPairs[0][1] !== neighbor) {
  throw new Error(`neighbor candidate pairs ${neighborPairs.length} does not hold the first grid body and the neighbor in id order`);
}
const satWorld = createWorld(SEED, 960, 540);
const satSquareA = makePolygon(satWorld, { x: 100, y: 100 }, squarePoints);
const satSquareB = makePolygon(satWorld, { x: 115, y: 100 }, squarePoints);
const squareContacts = findContacts([satSquareA, satSquareB]);
if (squareContacts.length !== 1) {
  throw new Error(`square contacts ${squareContacts.length} does not equal 1`);
}
const squareContact = squareContacts[0];
if (Math.abs(squareContact.depth - 5) > 0.001) {
  throw new Error(`square contact depth ${squareContact.depth} does not equal 5`);
}
if (Math.abs(squareContact.normal.x - 1) > 0.001 || Math.abs(squareContact.normal.y) > 0.001) {
  throw new Error(`square contact normal ${squareContact.normal.x},${squareContact.normal.y} does not equal 1,0`);
}
if (Math.abs(squareContact.point.x - 107.5) > 0.001) {
  throw new Error(`square contact point.x ${squareContact.point.x} does not equal 107.5`);
}
if (Math.abs(squareContact.point.y - 100) > 0.001) {
  throw new Error(`square contact point.y ${squareContact.point.y} does not equal 100`);
}
const separatedWorld = createWorld(SEED, 960, 540);
const separatedA = makePolygon(separatedWorld, { x: 100, y: 100 }, squarePoints);
const separatedB = makePolygon(separatedWorld, { x: 140, y: 100 }, squarePoints);
const separatedContacts = findContacts([separatedA, separatedB]);
if (separatedContacts.length !== 0) {
  throw new Error(`separated square contacts ${separatedContacts.length} does not equal 0`);
}
const circleSatWorld = createWorld(SEED, 960, 540);
const circleSatSquare = makePolygon(circleSatWorld, { x: 100, y: 100 }, squarePoints);
const circleSatCircle = makeFallingCircle(circleSatWorld, { x: 115, y: 100 }, 10);
const circleSatContacts = findContacts([circleSatSquare, circleSatCircle]);
if (circleSatContacts.length !== 1) {
  throw new Error(`circle square contacts ${circleSatContacts.length} does not equal 1`);
}
const circleSatContact = circleSatContacts[0];
if (Math.abs(circleSatContact.depth - 5) > 0.001) {
  throw new Error(`circle square contact depth ${circleSatContact.depth} does not equal 5`);
}
if (Math.abs(circleSatContact.normal.x - 1) > 0.001 || Math.abs(circleSatContact.normal.y) > 0.001) {
  throw new Error(`circle square contact normal ${circleSatContact.normal.x},${circleSatContact.normal.y} does not equal 1,0`);
}
const impulseWorld = createWorld(SEED, 960, 540);
const impulseA = makeFallingCircle(impulseWorld, { x: 100, y: 100 }, 10);
const impulseB = makeFallingCircle(impulseWorld, { x: 115, y: 100 }, 10);
impulseA.velocity = { x: 0, y: 0 };
impulseB.velocity = { x: -120, y: 50 };
const impulseContacts = findContacts([impulseA, impulseB]);
if (impulseContacts.length !== 1) {
  throw new Error(`circle impulse contacts ${impulseContacts.length} does not equal 1`);
}
const impulseContact = impulseContacts[0];
if (Math.abs(impulseContact.depth - 5) > 0.001) {
  throw new Error(`circle impulse contact depth ${impulseContact.depth} does not equal 5`);
}
if (Math.abs(impulseContact.normal.x - 1) > 0.001 || Math.abs(impulseContact.normal.y) > 0.001) {
  throw new Error(`circle impulse contact normal ${impulseContact.normal.x},${impulseContact.normal.y} does not equal 1,0`);
}
if (Math.abs(impulseContact.point.x - 107.5) > 0.001 || Math.abs(impulseContact.point.y - 100) > 0.001) {
  throw new Error(`circle impulse contact point ${impulseContact.point.x},${impulseContact.point.y} does not equal 107.5,100`);
}
solveContacts(impulseWorld, FIXED_DT / SUBSTEPS);
if (Math.abs((impulseB.velocity.x - impulseA.velocity.x) - 24) > 1) {
  throw new Error(`circle impulse relative velocity.x ${impulseB.velocity.x - impulseA.velocity.x} does not equal 24 within 1`);
}
if (Math.abs(impulseA.velocity.x - -72) > 1) {
  throw new Error(`circle impulse velocity.x ${impulseA.velocity.x} does not equal -72 within 1`);
}
if (Math.abs((impulseB.velocity.y - impulseA.velocity.y) - 33.33) > 1) {
  throw new Error(`circle impulse tangential relative velocity.y ${impulseB.velocity.y - impulseA.velocity.y} does not equal 33.33 within 1`);
}
for (const contact of findContacts([impulseA, impulseB])) {
  if (contact.depth > 0.001) {
    throw new Error(`circle impulse overlap depth ${contact.depth} exceeds 0.001 after correction`);
  }
}
const offCenterWorld = createWorld(SEED, 960, 540);
const leftSquare = makePolygon(offCenterWorld, { x: 100, y: 100 }, squarePoints);
const rightSquare = makePolygon(offCenterWorld, { x: 115, y: 106 }, squarePoints);
rightSquare.velocity = { x: -120, y: 0 };
const offCenterContacts = findContacts([leftSquare, rightSquare]);
if (offCenterContacts.length !== 1) {
  throw new Error(`off center contacts ${offCenterContacts.length} does not equal 1`);
}
if (Math.abs(offCenterContacts[0].point.y - 103) > 0.001) {
  throw new Error(`off center contact point.y ${offCenterContacts[0].point.y} does not equal 103`);
}
solveContacts(offCenterWorld, FIXED_DT / SUBSTEPS);
if (!(leftSquare.angularVelocity > 1)) {
  throw new Error(`off center impulse left angular velocity ${leftSquare.angularVelocity} is not above 1`);
}
if (!(rightSquare.angularVelocity > 1)) {
  throw new Error(`off center impulse right angular velocity ${rightSquare.angularVelocity} is not above 1`);
}
if (Math.abs(rightSquare.velocity.x - -56.6) > 1) {
  throw new Error(`off center impulse right velocity.x ${rightSquare.velocity.x} does not equal -56.6 within 1`);
}
if (Math.abs(leftSquare.velocity.x - -63.4) > 1) {
  throw new Error(`off center impulse left velocity.x ${leftSquare.velocity.x} does not equal -63.4 within 1`);
}
if (!(rightSquare.velocity.x > -120)) {
  throw new Error(`off center impulse velocity.x ${rightSquare.velocity.x} did not increase from -120`);
}
const containmentWorld = createWorld(SEED, 960, 540);
const bigSquarePoints = squarePoints.map((point) => ({ x: point.x * 2, y: point.y * 2 }));
const containmentA = makePolygon(containmentWorld, { x: 100, y: 100 }, bigSquarePoints);
const containmentB = makePolygon(containmentWorld, { x: 105, y: 100 }, squarePoints);
const containmentContacts = findContacts([containmentA, containmentB]);
if (containmentContacts.length !== 1) {
  throw new Error(`containment contacts ${containmentContacts.length} does not equal 1`);
}
const containmentContact = containmentContacts[0];
if (Math.abs(containmentContact.depth - 25) > 0.001) {
  throw new Error(`containment contact depth ${containmentContact.depth} does not equal 25`);
}
if (Math.abs(containmentContact.normal.x - 1) > 0.001 || Math.abs(containmentContact.normal.y) > 0.001) {
  throw new Error(`containment contact normal ${containmentContact.normal.x},${containmentContact.normal.y} does not equal 1,0`);
}
if (Math.abs(containmentContact.point.x - 107.5) > 0.001 || Math.abs(containmentContact.point.y - 100) > 0.001) {
  throw new Error(`containment contact point ${containmentContact.point.x},${containmentContact.point.y} does not equal 107.5,100`);
}
const dotZeroWorld = createWorld(SEED, 960, 540);
const trianglePoints = [{ x: -20, y: -20 }, { x: 20, y: -20 }, { x: -20, y: 20 }];
const smallSquarePoints = squarePoints.map((point) => ({ x: point.x / 2, y: point.y / 2 }));
const dotZeroA = makePolygon(dotZeroWorld, { x: 100, y: 100 }, trianglePoints);
const dotZeroB = makePolygon(dotZeroWorld, { x: 100 - 20 / 3, y: 100 - 20 / 3 }, smallSquarePoints);
const dotZeroContacts = findContacts([dotZeroA, dotZeroB]);
if (dotZeroContacts.length !== 1) {
  throw new Error(`dot zero contacts ${dotZeroContacts.length} does not equal 1`);
}
const dotZeroContact = dotZeroContacts[0];
if (Math.abs(dotZeroContact.depth - 16.5) > 0.05) {
  throw new Error(`dot zero contact depth ${dotZeroContact.depth} does not equal 16.5 within 0.05`);
}
if (!(dotZeroContact.normal.x > 0.7 && dotZeroContact.normal.y > 0.7)) {
  throw new Error(`dot zero contact normal ${dotZeroContact.normal.x},${dotZeroContact.normal.y} does not have both components above 0.7`);
}
const circleBoundaryWorld = createWorld(SEED, 960, 540);
const circleBoundarySquare = makePolygon(circleBoundaryWorld, { x: 100, y: 100 }, squarePoints);
const circleBoundaryCircle = makeFallingCircle(circleBoundaryWorld, { x: 118, y: 103 }, 10);
const circleBoundaryContacts = findContacts([circleBoundarySquare, circleBoundaryCircle]);
if (circleBoundaryContacts.length !== 1) {
  throw new Error(`circle boundary contacts ${circleBoundaryContacts.length} does not equal 1`);
}
const circleBoundaryContact = circleBoundaryContacts[0];
if (Math.abs(circleBoundaryContact.depth - 2) > 0.001) {
  throw new Error(`circle boundary contact depth ${circleBoundaryContact.depth} does not equal 2`);
}
if (Math.abs(circleBoundaryContact.normal.x - 1) > 0.001 || Math.abs(circleBoundaryContact.normal.y) > 0.001) {
  throw new Error(`circle boundary contact normal ${circleBoundaryContact.normal.x},${circleBoundaryContact.normal.y} does not equal 1,0`);
}
if (Math.abs(circleBoundaryContact.point.x - 109) > 0.001 || Math.abs(circleBoundaryContact.point.y - 101.5) > 0.001) {
  throw new Error(`circle boundary contact point ${circleBoundaryContact.point.x},${circleBoundaryContact.point.y} does not equal 109,101.5`);
}
const wakeWorld = createWorld(SEED, 960, 540);
const sleepingCircle = makeFallingCircle(wakeWorld, { x: 100, y: 100 }, 10);
sleepingCircle.sleeping = true;
sleepingCircle.velocity = { x: 0, y: 0 };
const wakingCircle = makeFallingCircle(wakeWorld, { x: 115, y: 100 }, 10);
wakingCircle.velocity = { x: -120, y: 0 };
solveContacts(wakeWorld, FIXED_DT / SUBSTEPS);
if (sleepingCircle.sleeping !== false) {
  throw new Error("wake on contact did not clear the sleeping state");
}
if (!(sleepingCircle.velocity.x < -1)) {
  throw new Error(`wake on contact produced velocity.x ${sleepingCircle.velocity.x}, expected below -1`);
}
const materialWorld = createWorld(SEED, 960, 540);
const materialNextId = materialWorld.nextId;
const materialBodyCount = materialWorld.bodies.length;
let circleMaterialThrew = false;
try {
  makeFallingCircle(materialWorld, { x: 100, y: 100 }, 10, 1, "toString");
} catch {
  circleMaterialThrew = true;
}
if (!circleMaterialThrew) {
  throw new Error("unknown material toString did not throw for a circle maker");
}
let polygonMaterialThrew = false;
try {
  makePolygon(materialWorld, { x: 200, y: 100 }, squarePoints, 1, "constructor");
} catch {
  polygonMaterialThrew = true;
}
if (!polygonMaterialThrew) {
  throw new Error("unknown material constructor did not throw for a polygon maker");
}
if (materialWorld.nextId !== materialNextId || materialWorld.bodies.length !== materialBodyCount) {
  throw new Error(`unknown material throw consumed an id or added a body, nextId ${materialWorld.nextId} and bodies ${materialWorld.bodies.length}`);
}
const orderingWorld = createWorld(SEED, 960, 540);
const orderingA = makeFallingCircle(orderingWorld, { x: 100, y: 100 }, 10);
const orderingB = makeFallingCircle(orderingWorld, { x: 110, y: 100 }, 10);
const orderingC = makeFallingCircle(orderingWorld, { x: 105, y: 100 }, 10);
const orderingContacts = findContacts([orderingC, orderingA, orderingB]);
if (orderingContacts.length !== 3) {
  throw new Error(`ordering contacts ${orderingContacts.length} does not equal 3`);
}
if (orderingContacts[0].a !== orderingA || orderingContacts[0].b !== orderingB
  || orderingContacts[1].a !== orderingA || orderingContacts[1].b !== orderingC
  || orderingContacts[2].a !== orderingB || orderingContacts[2].b !== orderingC) {
  throw new Error("ordering contacts are not A-B, A-C, B-C in that order");
}
const rigidStackWorld = createWorld(SEED, 960, 540);
rigidStackWorld.bodies.length = 0;
const lowerCircle = makeFallingCircle(rigidStackWorld, { x: 200, y: 530 }, 10);
const upperCircle = makeFallingCircle(rigidStackWorld, { x: 200, y: 506 }, 10);
for (let tick = 0; tick < 1200; tick += 1) stepWorld(rigidStackWorld);
if (Math.abs(lowerCircle.position.y - 530) > 3) {
  throw new Error(`stack lower circle position.y ${lowerCircle.position.y} is not within 3 of 530`);
}
if (Math.abs(upperCircle.position.y - 510) > 3) {
  throw new Error(`stack upper circle position.y ${upperCircle.position.y} is not within 3 of 510`);
}
if (!(length(lowerCircle.velocity) < 5)) {
  throw new Error(`stack lower circle speed ${length(lowerCircle.velocity)} is not below 5`);
}
if (!(length(upperCircle.velocity) < 5)) {
  throw new Error(`stack upper circle speed ${length(upperCircle.velocity)} is not below 5`);
}
if (upperCircle.sleeping !== true) {
  throw new Error("stack upper circle is not sleeping");
}
const stackLowerY = lowerCircle.position.y;
const stackUpperY = upperCircle.position.y;
for (let tick = 0; tick < 120; tick += 1) stepWorld(rigidStackWorld);
if (lowerCircle.position.y !== stackLowerY || upperCircle.position.y !== stackUpperY) {
  throw new Error(`sleeping stack moved from ${stackLowerY},${stackUpperY} to ${lowerCircle.position.y},${upperCircle.position.y}`);
}
const heldWorld = createWorld(SEED, 960, 540);
heldWorld.bodies.length = 0;
heldWorld.settings.gravityY = 0;
const heldSquare = makePolygon(heldWorld, { x: 100, y: 100 }, squarePoints);
const otherSquare = makePolygon(heldWorld, { x: 200, y: 100 }, squarePoints);
heldWorld.grab = { target: heldSquare, point: { x: 400, y: 100 } };
for (let tick = 0; tick < 240; tick += 1) {
  const toPoint = { x: heldWorld.grab.point.x - heldSquare.position.x, y: heldWorld.grab.point.y - heldSquare.position.y };
  const toPointLength = length(toPoint);
  heldSquare.velocity = toPointLength > 0
    ? { x: toPoint.x / toPointLength * 150, y: toPoint.y / toPointLength * 150 }
    : { x: 0, y: 0 };
  stepWorld(heldWorld);
  if (heldSquare.sleeping !== false) {
    throw new Error(`held body is sleeping at tick ${heldWorld.tick}`);
  }
  for (const contact of findContacts([heldSquare, otherSquare])) {
    if (contact.depth > 0.01) {
      throw new Error(`held body overlap depth ${contact.depth} exceeds 0.01 at tick ${heldWorld.tick}`);
    }
  }
}
if (!(heldSquare.position.x > 170)) {
  throw new Error(`held body position.x ${heldSquare.position.x} did not pass 170`);
}
if (!(otherSquare.position.x > 200)) {
  throw new Error(`other body position.x ${otherSquare.position.x} did not pass 200`);
}
console.log("ok");
