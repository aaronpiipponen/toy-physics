// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, makeFallingCircle } from "./js/bodies.js";
import { nearestGrabbable, outlineContains } from "./js/interaction.js";
import { recordEvent } from "./js/events.js";
import { KIND_COLORS } from "./js/render.js";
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
  recordEvent(world, { type: "grab", targetId: body.id, point });
  recordEvent(world, { type: "move", point });
  for (let tick = 0; tick < 60; tick += 1) stepWorld(world);
  if (!(distance(body.position, point) < grabDistance)) throw new Error("grabbed body does not move toward the point");
  if (body.position.x === point.x && body.position.y === point.y) throw new Error("grabbed body lands on the point");
  if (!world.grab) throw new Error("grab is missing after move");
  recordEvent(world, { type: "release" });
  if (world.grab) throw new Error("grab survives release");
  if (world.recordedEvents.length !== 3) throw new Error("recorded events do not hold the grab sequence");
  if (world.recordedEvents.map((event) => event.type).join(",") !== "grab,move,release") {
    throw new Error("recorded events are out of order");
  }
  if (world.recordedEvents.some((event) => typeof event.tick !== "number")) {
    throw new Error("a recorded event carries no tick");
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

console.log("ok");
