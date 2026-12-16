// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, gravityForKind, dampingForKind } from "./js/world.js";
import { makeClothPatch } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makePolygon, MATERIALS } from "./js/bodies.js";
import { buildSpatialHash, candidatePairs } from "./js/collision.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { pickTarget } from "./js/app.js";
import { createCamera } from "./js/camera.js";
import {
  BACKGROUND_COLOR,
  KIND_COLORS,
  CONSTRAINT_COLOR,
  FLOOR_COLOR,
  SHAPE_COLOR,
} from "./js/render.js";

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

const pinnedWorld = createWorld(SEED, 960, 540);
const pinnedParticle = pinnedWorld.particles.find((particle) => particle.pinned);
const pinnedAt = { ...pinnedParticle.position };
for (let tick = 0; tick < 120; tick += 1) stepWorld(pinnedWorld);
if (pinnedParticle.position.x !== pinnedAt.x || pinnedParticle.position.y !== pinnedAt.y) {
  throw new Error("a pinned particle moved");
}

const drape = createWorld(SEED, 960, 540);
drape.particles = [];
drape.constraints = [];
drape.bodies = [];
makeClothPatch(drape, { x: 200, y: 20 }, 6, 4, 20);
for (let tick = 0; tick < 2400; tick += 1) stepWorld(drape);
let worstStretch = 0;
for (const constraint of drape.constraints) {
  const dx = constraint.b.position.x - constraint.a.position.x;
  const dy = constraint.b.position.y - constraint.a.position.y;
  const current = Math.sqrt(dx * dx + dy * dy);
  worstStretch = Math.max(worstStretch, Math.abs(current - constraint.rest) / constraint.rest);
}
if (worstStretch > 0.05) throw new Error(`draped cloth did not settle within tolerance: ${worstStretch}`);

const overrideWorld = createWorld(SEED, 960, 540);
overrideWorld.settings.kindGravity.cloth = 0;
overrideWorld.settings.kindDamping.cloth = 0.5;
if (gravityForKind(overrideWorld.settings, "cloth") !== 0) throw new Error("cloth gravity override was ignored");
if (gravityForKind(overrideWorld.settings, "rope") !== overrideWorld.settings.gravityY) {
  throw new Error("a kind without an override did not inherit world gravity");
}
if (dampingForKind(overrideWorld.settings, "cloth") !== 0.5) throw new Error("cloth damping override was ignored");
if (dampingForKind(overrideWorld.settings, "rope") !== overrideWorld.settings.damping) {
  throw new Error("a kind without an override did not inherit world damping");
}
overrideWorld.particles = [];
overrideWorld.constraints = [];
overrideWorld.bodies = [];
const clothPatch = makeClothPatch(overrideWorld, { x: 200, y: 100 }, 3, 2, 20);
for (const particle of clothPatch) particle.pinned = false;
const clothY = clothPatch.map((particle) => particle.position.y);
for (let tick = 0; tick < 30; tick += 1) stepWorld(overrideWorld);
for (let index = 0; index < clothPatch.length; index += 1) {
  if (Math.abs(clothPatch[index].position.y - clothY[index]) > 1e-9) {
    throw new Error("zero gravity override did not stop the cloth particle from falling");
  }
}

function emptyWorld() {
  const world = createWorld(SEED, 960, 540);
  world.particles = [];
  world.constraints = [];
  world.bodies = [];
  return world;
}

const dropped = emptyWorld();
const droppedBody = makeFallingCircle(dropped, { x: 480, y: 100 }, 20);
for (let tick = 0; tick < 600; tick += 1) stepWorld(dropped);
if (Math.abs(droppedBody.position.y - (540 - 20)) > 0.5 || !droppedBody.sleeping) {
  throw new Error("dropped body did not settle on the floor");
}
if (Math.hypot(droppedBody.velocity.x, droppedBody.velocity.y) > 1e-6) {
  throw new Error("settled dropped body kept its velocity");
}

const stacked = emptyWorld();
const halfExtent = 22 * Math.cos(Math.PI / 4);
const stackBodies = [];
for (let index = 0; index < 5; index += 1) {
  stackBodies.push(makePolygon(stacked, { x: 480, y: 540 - halfExtent - index * (halfExtent * 2) }, 22, 4));
}
const stackStart = stackBodies.map((body) => ({ ...body.position }));
for (let tick = 0; tick < 1200; tick += 1) stepWorld(stacked);
for (let index = 0; index < stackBodies.length; index += 1) {
  const body = stackBodies[index];
  if (!body.sleeping) throw new Error(`stack body ${index} did not sleep`);
  if (Math.abs(body.position.y - stackStart[index].y) > 1 || Math.abs(body.position.x - stackStart[index].x) > 3) {
    throw new Error(`stack body ${index} did not hold its resting position`);
  }
  if (Math.abs(body.angle) > 0.05) throw new Error(`stack body ${index} tipped`);
}

const heldWorld = emptyWorld();
const heldBody = makeFallingCircle(heldWorld, { x: 300, y: 500 }, 20);
const blocker = makeFallingCircle(heldWorld, { x: 400, y: 500 }, 20);
const heldStart = heldBody.position.x;
heldWorld.grab = { target: heldBody, point: { x: 500, y: 500 } };
for (let tick = 0; tick < 300; tick += 1) {
  stepWorld(heldWorld);
  const gap = Math.hypot(heldBody.position.x - blocker.position.x, heldBody.position.y - blocker.position.y);
  if (gap < 40 - 0.05) throw new Error(`held body overlapped the body it was pulled into: ${gap}`);
}
if (!(heldBody.position.x > heldStart + 100)) throw new Error("held body was not pulled past the blocker");

function pairCountFor(count, seed) {
  const spread = createRng(seed);
  const columns = Math.ceil(Math.sqrt(count * 2));
  const spacing = 24;
  const bodies = [];
  for (let index = 0; index < count; index += 1) {
    bodies.push({
      id: index,
      kind: "circle",
      radius: 8,
      position: {
        x: (index % columns) * spacing + spread.next() * 4,
        y: Math.floor(index / columns) * spacing + spread.next() * 4,
      },
    });
  }
  return candidatePairs(buildSpatialHash(bodies, 64)).length;
}
const pairsSmall = pairCountFor(200, 42);
const pairsLarge = pairCountFor(800, 42);
if (!(pairsLarge > pairsSmall && pairsLarge < pairsSmall * 8)) {
  throw new Error(`spatial hash candidate pairs did not grow linearly: ${pairsSmall} to ${pairsLarge}`);
}
if (Object.keys(MATERIALS).length < 2) throw new Error("material table is too small");

const pickWorld = emptyWorld();
const patch = makeClothPatch(pickWorld, { x: 100, y: 100 }, 2, 2, 30);
const pinnedTop = patch[0];
const looseNeighbor = patch[2];
const camera = createCamera();
const pickedParticle = pickTarget(pickWorld, 108, 131, camera);
if (pickedParticle === null || pickedParticle.kind !== "particle" || pickedParticle.item !== looseNeighbor) {
  throw new Error("nearest unpinned particle was not picked within 24 pixels");
}
if (pickTarget(pickWorld, 100, 103, camera) !== null) {
  throw new Error("pinned particle should not be picked by a drag");
}
if (pickTarget(pickWorld, 100, 103, camera, true).item !== pinnedTop) {
  throw new Error("erase lookup did not include a pinned particle");
}
const pickBodyWorld = emptyWorld();
const pickCircle = makeFallingCircle(pickBodyWorld, { x: 200, y: 200 }, 20);
if (pickTarget(pickBodyWorld, 205, 205, camera).item !== pickCircle) {
  throw new Error("body outline lookup did not pick a circle");
}
const pickPolygon = makePolygon(pickBodyWorld, { x: 300, y: 200 }, 30, 4);
if (pickTarget(pickBodyWorld, 300, 200, camera).item !== pickPolygon) {
  throw new Error("body outline lookup did not pick a polygon");
}

const dragWorld = emptyWorld();
const dragBody = makeFallingCircle(dragWorld, { x: 300, y: 300 }, 20);
dragBody.sleeping = true;
const dragStartX = dragBody.position.x;
const grabEvent = recordEvent(dragWorld, {
  type: "grab",
  targetId: dragBody.id,
  point: { x: 360, y: 300 },
});
if (dragWorld.grab === null || dragWorld.grab.target !== dragBody || dragBody.sleeping) {
  throw new Error("grab event did not set the grab or wake the grabbed body");
}
recordEvent(dragWorld, { type: "move", point: { x: 380, y: 300 } });
const moveEvent = dragWorld.recordedEvents[dragWorld.recordedEvents.length - 1];
if (moveEvent.type !== "move" || dragWorld.grab.point.x !== 380) {
  throw new Error("move event did not move the grab point");
}
for (let tick = 0; tick < 20; tick += 1) stepWorld(dragWorld);
if (!(dragBody.position.x > dragStartX) || dragBody.sleeping) {
  throw new Error("grabbed body did not move toward the pointer");
}
if (dragBody.position.x >= 380 - 1e-6) {
  throw new Error("grabbed body was placed on the pointer instead of pulled toward it");
}
recordEvent(dragWorld, { type: "release" });
if (dragWorld.grab !== null || dragWorld.recordedEvents.length !== 3) {
  throw new Error("release event did not clear the grab");
}
if (grabEvent.tick !== 0 || dragWorld.constraints.length !== 0) {
  throw new Error("grab event was stamped wrongly or entered constraints");
}

const colorEntries = [
  ["background", BACKGROUND_COLOR],
  ["constraint", CONSTRAINT_COLOR],
  ["floor", FLOOR_COLOR],
  ["shape", SHAPE_COLOR],
  ...Object.entries(KIND_COLORS).map(([kind, color]) => [`kind ${kind}`, color]),
  ...Object.entries(MATERIALS).map(([name, material]) => [`material ${name}`, material.color]),
];
const seenColors = new Map();
for (const [name, color] of colorEntries) {
  if (seenColors.has(color)) {
    throw new Error(`${name} color ${color} duplicates ${seenColors.get(color)}`);
  }
  if (name !== "background" && color === BACKGROUND_COLOR) {
    throw new Error(`${name} color matches the background`);
  }
  seenColors.set(color, name);
}

console.log("ok");
