// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, resizeWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, makeFallingCircle } from "./js/bodies.js";
import { createCamera, createPointerTools, nearestGrabbable, outlineContains, panCamera, screenToWorld, zoomCamera } from "./js/interaction.js";
import { recordEvent } from "./js/events.js";
import { KIND_COLORS, createTrails, recordTrails } from "./js/render.js";
import { distance } from "./js/vec2.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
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

console.log("ok");
