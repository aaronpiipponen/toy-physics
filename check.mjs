// Headless deterministic check for the world state, ids, opening-scene circle placement, circle
// and polygon body mass, inertia and outlines, floor settling, outline bounds, grab pull, recorded
// events, spatial hash candidate pairs, SAT contacts including containment, material colors and
// prototype material rejection, friction and restitution pairs, polygon wall contact, off-center
// impulse, centered and off-center stack settling, sleeping and waking, held-body contact and the
// exported grabbed body step, seeded presets, scenario serialization, replay, exact reset, fixed
// tick clock, step timing, control names in index.html, scene and overlay colors, camera actions
// and mapping, pointer and erase lookup, add and erase events, world resize, trail history and
// pruning, keyboard shortcuts, cloth constraints, per-kind overrides, wind, seeded soft-body loops
// and ropes, constraint tearing, runtime pinning, cloth drape and wind motion.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT, serializeWorld, deserializeWorld, resizeWorld } from "./js/world.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";
import { makeRope } from "./js/cloth.js";
import { makeFallingCircle, makeConvexPolygon, bodyOutline, outlineBounds, MATERIALS } from "./js/bodies.js";
import { KIND_COLORS, TRAIL_COLOR, COLLISION_SHAPE_COLOR } from "./js/render.js";
import { CELL_SIZE, rebuildSpatialHash } from "./js/spatialHash.js";
import { outlineContact } from "./js/narrowphase.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { distance } from "./js/vec2.js";
import { PRESETS, serializeScenario, deserializeScenario, replayScenario } from "./js/scenarios.js";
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
const otherSeed = createWorld(SEED + 1, 960, 540);
const placed = (world, kind) =>
  world.particles.filter((particle) => particle.kind === kind).map((particle) => ({ ...particle.position }));
if (JSON.stringify(placed(first, "softbody")) === JSON.stringify(placed(otherSeed, "softbody"))) {
  throw new Error("soft-body loop placement does not vary with the seed");
}
if (JSON.stringify(placed(first, "rope")) === JSON.stringify(placed(otherSeed, "rope"))) {
  throw new Error("rope placement does not vary with the seed");
}
if (JSON.stringify(placed(first, "cloth")) !== JSON.stringify(placed(otherSeed, "cloth"))) {
  throw new Error("cloth placement varies with the seed");
}
const loop = first.particles.filter((particle) => particle.kind === "softbody");
if (loop.length !== 10) throw new Error("opening soft-body loop does not hold 10 particles");
if (!loop[0].pinned) throw new Error("opening soft-body loop top particle is not pinned");
for (let index = 1; index < loop.length; index += 1) {
  if (loop[index].pinned) throw new Error("opening soft-body loop pins a particle other than the top");
}
const loopConstraints = first.constraints.filter(
  (constraint) => constraint.a.kind === "softbody" || constraint.b.kind === "softbody",
);
if (loopConstraints.length !== 15) throw new Error("opening soft-body loop does not hold 15 constraints");
for (const constraint of loopConstraints) {
  if (constraint.a.kind !== "softbody" || constraint.b.kind !== "softbody") {
    throw new Error("soft-body loop constraint joins a particle outside the loop");
  }
  const rest = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(constraint.rest - rest) > 1e-9 || !(constraint.rest > 0)) {
    throw new Error("soft-body loop constraint rest length does not match its initial distance");
  }
}
for (const particle of loop) {
  const index = loop.indexOf(particle);
  const before = loop[(index + loop.length - 1) % loop.length];
  const after = loop[(index + 1) % loop.length];
  const perimeterCount = loopConstraints.filter(
    (constraint) =>
      (constraint.a === particle && (constraint.b === before || constraint.b === after)) ||
      (constraint.b === particle && (constraint.a === before || constraint.a === after)),
  ).length;
  if (perimeterCount !== 2) {
    throw new Error("soft-body loop particle is not in exactly two perimeter constraints");
  }
  const opposite = loop[(index + loop.length / 2) % loop.length];
  const acrossCount = loopConstraints.filter(
    (constraint) =>
      (constraint.a === particle && constraint.b === opposite) ||
      (constraint.b === particle && constraint.a === opposite),
  ).length;
  if (acrossCount !== 1) {
    throw new Error("soft-body loop particle is not joined to the particle across the loop");
  }
}
const visitedLoop = [];
let currentLoop = loop[0];
let previousLoop = null;
for (let walk = 0; walk < loop.length; walk += 1) {
  visitedLoop.push(currentLoop);
  const neighbours = [];
  for (const constraint of loopConstraints) {
    if (constraint.a === currentLoop) neighbours.push(constraint.b);
    else if (constraint.b === currentLoop) neighbours.push(constraint.a);
  }
  const ringNeighbours = neighbours.filter((particle) => {
    const offset = Math.abs(loop.indexOf(particle) - loop.indexOf(currentLoop));
    return offset === 1 || offset === loop.length - 1;
  });
  const nextLoop = ringNeighbours.find((particle) => particle !== previousLoop);
  if (nextLoop === undefined) throw new Error("soft-body loop walk has no next neighbour");
  previousLoop = currentLoop;
  currentLoop = nextLoop;
}
if (currentLoop !== loop[0]) throw new Error("soft-body loop walk does not return to its first particle");
for (const particle of loop) {
  if (visitedLoop.indexOf(particle) === -1 || visitedLoop.lastIndexOf(particle) !== visitedLoop.indexOf(particle)) {
    throw new Error("soft-body loop walk does not visit every particle once");
  }
}
const rope = first.particles.filter((particle) => particle.kind === "rope");
if (rope.length !== 8) throw new Error("opening rope does not hold 8 particles");
if (!rope[0].pinned) throw new Error("opening rope first particle is not pinned");
if (rope[7].pinned) throw new Error("opening rope last particle is pinned");
for (let index = 1; index < 7; index += 1) {
  if (rope[index].pinned) throw new Error("opening rope pins an inner particle");
}
const ropeConstraints = first.constraints.filter(
  (constraint) => constraint.a.kind === "rope" || constraint.b.kind === "rope",
);
if (ropeConstraints.length !== 7) throw new Error("opening rope does not hold 7 constraints");
for (const constraint of ropeConstraints) {
  if (constraint.a.kind !== "rope" || constraint.b.kind !== "rope") {
    throw new Error("rope constraint joins a particle outside the rope");
  }
  const rest = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(constraint.rest - rest) > 1e-9 || !(constraint.rest > 0)) {
    throw new Error("rope constraint rest length does not match its spacing");
  }
}
for (let index = 0; index < 7; index += 1) {
  if (!ropeConstraints.some((constraint) => constraint.a === rope[index] && constraint.b === rope[index + 1])) {
    throw new Error(`rope constraint ${index} does not join consecutive particles`);
  }
}
const loopTopStart = { ...loop[0].position };
const ropeTopStart = { ...rope[0].position };
const loopBottom = loop.reduce((lowest, particle) => (particle.position.y > lowest.position.y ? particle : lowest));
const loopBottomStart = { ...loopBottom.position };
const ropeBottomStart = { ...rope[7].position };
for (const body of first.bodies) {
  const mass = Math.PI * body.radius * body.radius * body.density;
  const inertia = 0.5 * mass * body.radius * body.radius;
  if (Math.abs(body.mass - mass) > 1e-9) throw new Error("body mass does not follow the disc area formula");
  if (Math.abs(body.inertia - inertia) > 1e-9) throw new Error("body inertia does not follow the disc formula");
}
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const pinnedParticle = first.particles.find((particle) => particle.pinned);
const pinnedStart = { x: pinnedParticle.position.x, y: pinnedParticle.position.y };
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
for (const body of first.bodies) {
  if (Math.abs(body.position.y - (first.height - body.radius)) > 1e-6) {
    throw new Error(`body ${body.id} did not settle one radius above the floor`);
  }
  if (Math.abs(body.velocity.y) > 1e-6) throw new Error(`body ${body.id} did not come to rest on the floor`);
}
if (pinnedParticle.position.x !== pinnedStart.x || pinnedParticle.position.y !== pinnedStart.y) {
  throw new Error(`pinned particle left its tick zero position at tick ${first.tick}`);
}
for (const constraint of first.constraints) {
  const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
  if (stretch > 2) throw new Error(`constraint stretched ${stretch} pixels from rest at tick ${first.tick}`);
}
if (loop[0].position.x !== loopTopStart.x || loop[0].position.y !== loopTopStart.y) {
  throw new Error("opening soft-body loop top left its tick zero position");
}
if (rope[0].position.x !== ropeTopStart.x || rope[0].position.y !== ropeTopStart.y) {
  throw new Error("opening rope first particle left its tick zero position");
}
if (loopBottom.position.x === loopBottomStart.x && loopBottom.position.y === loopBottomStart.y) {
  throw new Error("opening soft-body loop bottom did not move");
}
if (rope[7].position.x === ropeBottomStart.x && rope[7].position.y === ropeBottomStart.y) {
  throw new Error("opening rope last particle did not move");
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

{
  const xFractions = [0.18, 0.32, 0.44];
  for (const [width, height] of [
    [960, 720],
    [390, 650],
  ]) {
    const world = createWorld(SEED, width, height);
    if (world.bodies.length !== 3) throw new Error("opening scene does not place three circles");
    let clothMinX = Infinity;
    let clothMaxX = -Infinity;
    let clothMinY = Infinity;
    let clothMaxY = -Infinity;
    const clothParticleIdLimit = world.bodies[0].id;
    for (const particle of world.particles) {
      if (particle.id >= clothParticleIdLimit) continue;
      clothMinX = Math.min(clothMinX, particle.position.x);
      clothMaxX = Math.max(clothMaxX, particle.position.x);
      clothMinY = Math.min(clothMinY, particle.position.y);
      clothMaxY = Math.max(clothMaxY, particle.position.y);
    }
    const radii = [18, 14, 22];
    for (let index = 0; index < world.bodies.length; index += 1) {
      const body = world.bodies[index];
      if (body.radius !== radii[index]) {
        throw new Error(`opening scene circle ${index} radius does not follow the medium, small, large order`);
      }
      if (
        Math.abs(body.position.x - width * xFractions[index]) > 1e-9 ||
        Math.abs(body.position.y - height * 0.78) > 1e-9
      ) {
        throw new Error(`opening scene circle ${index} is not placed relative to the world size`);
      }
      if (body.position.x - body.radius < 0 || body.position.x + body.radius > width) {
        throw new Error(`opening scene circle ${index} is outside the world width`);
      }
      if (body.position.y - body.radius < 0 || body.position.y + body.radius >= height) {
        throw new Error(`opening scene circle ${index} is not loose above the floor`);
      }
      const overlapsCloth =
        body.position.x - body.radius < clothMaxX &&
        body.position.x + body.radius > clothMinX &&
        body.position.y - body.radius < clothMaxY &&
        body.position.y + body.radius > clothMinY;
      if (overlapsCloth) throw new Error(`opening scene circle ${index} overlaps the cloth patch`);
      if (index > 0) {
        const previous = world.bodies[index - 1];
        if (!(body.position.x - body.radius > previous.position.x + previous.radius)) {
          throw new Error("opening scene circles are not ordered left to right or overlap");
        }
      }
    }
  }
}

const squareVertices = [
  { x: -10, y: -10 },
  { x: 10, y: -10 },
  { x: 10, y: 10 },
  { x: -10, y: 10 },
];
const shapeWorld = createWorld(SEED, 960, 540);
const polygonShape = makeConvexPolygon(shapeWorld, { x: 100, y: 100 }, squareVertices, 2);
if (polygonShape.kind !== "polygon") throw new Error("polygon maker did not create a polygon body");
if (Math.abs(polygonShape.mass - 800) > 1e-6) throw new Error("polygon mass does not follow polygon area and density");
if (Math.abs(polygonShape.inertia - (2 * 8 * 10000) / 3) > 1e-6) {
  throw new Error("polygon inertia does not follow the polygon second moment");
}
const zeroAnglePolygonPoints = [
  { x: 90, y: 90 },
  { x: 110, y: 90 },
  { x: 110, y: 110 },
  { x: 90, y: 110 },
];
const polygonOutline = bodyOutline(polygonShape);
if (polygonOutline.kind !== "polygon" || polygonOutline.points.length !== zeroAnglePolygonPoints.length) {
  throw new Error("polygon outline is not a four-point polygon");
}
for (let index = 0; index < zeroAnglePolygonPoints.length; index += 1) {
  const point = polygonOutline.points[index];
  const expected = zeroAnglePolygonPoints[index];
  if (Math.abs(point.x - expected.x) > 1e-9 || Math.abs(point.y - expected.y) > 1e-9) {
    throw new Error(`angle zero polygon outline point ${index} is wrong`);
  }
}
polygonShape.angle = Math.PI / 2;
const rotatedPolygonPoints = [
  { x: 110, y: 90 },
  { x: 110, y: 110 },
  { x: 90, y: 110 },
  { x: 90, y: 90 },
];
const rotatedOutline = bodyOutline(polygonShape);
if (rotatedOutline.kind !== "polygon" || rotatedOutline.points.length !== rotatedPolygonPoints.length) {
  throw new Error("rotated polygon outline is not a four-point polygon");
}
for (let index = 0; index < rotatedPolygonPoints.length; index += 1) {
  const point = rotatedOutline.points[index];
  const expected = rotatedPolygonPoints[index];
  if (Math.abs(point.x - expected.x) > 1e-9 || Math.abs(point.y - expected.y) > 1e-9) {
    throw new Error(`rotated polygon outline point ${index} is wrong`);
  }
}

const lookup = createWorld(SEED, 960, 540);
const freeParticle = lookup.particles.find((particle) => !particle.pinned);
const nearParticle = { x: freeParticle.position.x + 10, y: freeParticle.position.y };
if (nearestGrabbable(lookup, nearParticle) !== freeParticle) {
  throw new Error("nearestGrabbable did not prefer the particle within its radius");
}
const targetBody = lookup.bodies[2];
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

const overridden = createWorld(SEED, 960, 540);
const clothStart = overridden.particles
  .filter((particle) => particle.kind === "cloth")
  .map((particle) => ({ x: particle.position.x, y: particle.position.y }));
if (clothStart.length === 0) throw new Error("opening state holds no cloth particles");
overridden.settings.kinds.cloth = { gravityY: 0 };
overridden.settings.wind = { x: 0, y: 0 };
stepWorld(overridden);
const clothAfter = overridden.particles.filter((particle) => particle.kind === "cloth");
for (let index = 0; index < clothStart.length; index += 1) {
  const position = clothAfter[index].position;
  if (position.x !== clothStart[index].x || position.y !== clothStart[index].y) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
  }
}
if (overridden.settings.gravityY !== 900) throw new Error("zero gravity override changed the world gravity");
const windy = createWorld(SEED, 960, 540);
windy.settings.gravityY = 0;
const windParticle = windy.particles.find((particle) => !particle.pinned);
const windStartX = windParticle.position.x;
stepWorld(windy);
if (!(windParticle.position.x < windStartX)) {
  throw new Error("wind did not move an unpinned particle in its negative x direction");
}
{
const grabbed = createWorld(SEED, 960, 540);
const body = grabbed.bodies[0];
const point = { x: body.position.x + 200, y: body.position.y };
body.sleeping = true;
grabbed.grab = { target: body, point };
const constraintCount = grabbed.constraints.length;
stepWorld(grabbed);
if (body.sleeping || !(body.position.x > point.x - 200)) throw new Error("grab did not wake and pull its body");
if (grabbed.constraints.length !== constraintCount) throw new Error("grab entered the constraint list");
}
const freeWorld = createWorld(SEED, 960, 540);
const freeRope = makeRope(freeWorld, { x: 40, y: 40 }, 4, 10, false, false);
const freeStart = freeRope.map((particle) => ({ ...particle.position }));
stepWorld(freeWorld);
for (let index = 0; index < freeRope.length; index += 1) {
  if (!(freeRope[index].position.y > freeStart[index].y)) {
    throw new Error(`free rope particle ${index} did not fall`);
  }
}
const topWorld = createWorld(SEED, 960, 540);
const topRope = makeRope(topWorld, { x: 40, y: 40 }, 4, 10, true, false);
const topStart = topRope.map((particle) => ({ ...particle.position }));
stepWorld(topWorld);
if (topRope[0].position.x !== topStart[0].x || topRope[0].position.y !== topStart[0].y) {
  throw new Error("top-pinned rope first particle moved");
}
if (!(topRope[3].position.y > topStart[3].y)) {
  throw new Error("top-pinned rope last particle did not fall");
}
const bottomWorld = createWorld(SEED, 960, 540);
const bottomRope = makeRope(bottomWorld, { x: 40, y: 40 }, 4, 10, false, true);
const bottomStart = bottomRope.map((particle) => ({ ...particle.position }));
stepWorld(bottomWorld);
if (bottomRope[3].position.x !== bottomStart[3].x || bottomRope[3].position.y !== bottomStart[3].y) {
  throw new Error("bottom-pinned rope last particle moved");
}
if (bottomRope[0].position.x === bottomStart[0].x && bottomRope[0].position.y === bottomStart[0].y) {
  throw new Error("bottom-pinned rope first particle did not move");
}
{
  const defaultWorld = createWorld(SEED, 960, 540);
  if (defaultWorld.settings.stretchLimit !== 8) throw new Error("default stretch limit is not 8");
  if (defaultWorld.constraints.length !== 230) throw new Error("opening world does not hold 230 constraints");
  for (let tick = 0; tick < 600; tick += 1) stepWorld(defaultWorld);
  if (defaultWorld.constraints.length !== 230) throw new Error("opening constraints tore under the default stretch limit");
}
{
  for (const kind of ["cloth", "softbody", "rope"]) {
    const pinWorld = createWorld(SEED, 960, 540);
    const target = pinWorld.particles.find((particle) => particle.kind === kind && !particle.pinned);
    if (target === undefined) throw new Error(`opening state has no unpinned ${kind} particle`);
    const pinnedPosition = { ...target.position };
    recordEvent(pinWorld, { type: "pin", targetId: target.id });
    if (!target.pinned) throw new Error(`runtime pin did not pin a ${kind} particle`);
    stepWorld(pinWorld);
    if (target.position.x !== pinnedPosition.x || target.position.y !== pinnedPosition.y) {
      throw new Error(`pinned ${kind} particle moved`);
    }
    recordEvent(pinWorld, { type: "unpin", targetId: target.id });
    if (target.pinned) throw new Error(`runtime unpin did not unpin a ${kind} particle`);
    const releasedPosition = { ...target.position };
    stepWorld(pinWorld);
    if (target.position.x === releasedPosition.x && target.position.y === releasedPosition.y) {
      throw new Error(`unpinned ${kind} particle did not move`);
    }
  }
}
{
  const tearWorld = createWorld(SEED, 960, 540);
  const tearList = tearWorld.constraints;
  const chosen = [];
  for (const kind of ["cloth", "softbody", "rope"]) {
    const constraint = tearWorld.constraints.find(
      (candidate) => candidate.a.kind === kind && candidate.b.kind === kind,
    );
    if (constraint === undefined) throw new Error(`opening world has no ${kind} constraint`);
    constraint.b.position.x = constraint.a.position.x + constraint.rest + 200;
    constraint.b.position.y = constraint.a.position.y;
    constraint.b.previous.x = constraint.b.position.x;
    constraint.b.previous.y = constraint.b.position.y;
    chosen.push(constraint);
  }
  stepWorld(tearWorld);
  if (tearWorld.constraints !== tearList) throw new Error("tearing replaced the constraint list");
  for (const constraint of chosen) {
    if (tearWorld.constraints.includes(constraint)) {
      throw new Error(`${constraint.a.kind} constraint did not tear at a 200 px stretch`);
    }
  }
  const raisedWorld = createWorld(SEED, 960, 540);
  raisedWorld.settings.stretchLimit = 250;
  const raisedList = raisedWorld.constraints;
  const raisedConstraint = raisedList.find(
    (candidate) => candidate.a.kind === "cloth" && candidate.b.kind === "cloth",
  );
  if (raisedConstraint === undefined) throw new Error("opening world has no cloth constraint");
  raisedConstraint.b.position.x = raisedConstraint.a.position.x + raisedConstraint.rest + 200;
  raisedConstraint.b.position.y = raisedConstraint.a.position.y;
  raisedConstraint.b.previous.x = raisedConstraint.b.position.x;
  raisedConstraint.b.previous.y = raisedConstraint.b.position.y;
  stepWorld(raisedWorld);
  if (raisedWorld.constraints !== raisedList) throw new Error("tearing replaced the constraint list");
  if (raisedWorld.constraints.length !== 230 || !raisedWorld.constraints.includes(raisedConstraint)) {
    throw new Error("a 200 px stretch tore under a raised stretch limit");
  }
}
{
  // Lift every unpinned cloth particle 12 px with wind set to zero. The patches drape back down and settle within a 0.1 px rest-length and next-tick tolerance.
  const drapeWorld = createWorld(SEED, 960, 540);
  drapeWorld.settings.wind = { x: 0, y: 0 };
  const drapeCloth = drapeWorld.particles.filter((particle) => particle.kind === "cloth");
  for (const particle of drapeCloth) {
    if (particle.pinned) continue;
    particle.position.y -= 12;
    particle.previous.y = particle.position.y;
  }
  const drapeStart = drapeCloth.map((particle) => ({ ...particle.position }));
  for (let tick = 0; tick < 600; tick += 1) stepWorld(drapeWorld);
  const clothConstraints = drapeWorld.constraints.filter(
    (constraint) => constraint.a.kind === "cloth" && constraint.b.kind === "cloth",
  );
  if (clothConstraints.length !== 208) throw new Error("opening cloth constraints are missing");
  for (const constraint of clothConstraints) {
    const length = distance(constraint.a.position, constraint.b.position);
    if (Math.abs(length - constraint.rest) > 0.1) {
      throw new Error("draped cloth constraint did not settle at its rest length");
    }
  }
  for (let index = 0; index < drapeCloth.length; index += 1) {
    if (drapeCloth[index].pinned) continue;
    if (!(drapeCloth[index].position.y > drapeStart[index].y + 10)) {
      throw new Error("draped cloth particle did not move down toward its rest position");
    }
  }
  const settledPositions = drapeCloth.map((particle) => ({ ...particle.position }));
  stepWorld(drapeWorld);
  for (let index = 0; index < drapeCloth.length; index += 1) {
    const movedX = Math.abs(drapeCloth[index].position.x - settledPositions[index].x);
    const movedY = Math.abs(drapeCloth[index].position.y - settledPositions[index].y);
    if (movedX > 0.1 || movedY > 0.1) throw new Error("draped cloth did not settle");
  }
}
{
  // The sampled opening world shows visible wind motion with pinned anchors held and the loop ring open.
  const motionWorld = createWorld(SEED, 960, 540);
  const motionCloth = motionWorld.particles.filter((particle) => particle.kind === "cloth");
  const motionRope = motionWorld.particles.filter((particle) => particle.kind === "rope");
  const motionLoop = motionWorld.particles.filter((particle) => particle.kind === "softbody");
  const clothLeftFirst = motionCloth.slice(0, 60)[50];
  const clothLeftSecond = motionCloth.slice(60, 120)[50];
  const ropeFreeEnd = motionRope[7];
  const loopBottom = motionLoop[5];
  const ropeTopStart = { ...motionRope[0].position };
  const loopTopStart = { ...motionLoop[0].position };
  const clothFirstRange = { min: clothLeftFirst.position.x, max: clothLeftFirst.position.x };
  const clothSecondRange = { min: clothLeftSecond.position.x, max: clothLeftSecond.position.x };
  const ropeRange = { min: ropeFreeEnd.position.x, max: ropeFreeEnd.position.x };
  const loopRange = { min: loopBottom.position.x, max: loopBottom.position.x };
  for (let tick = 1; tick <= 2400; tick += 1) {
    stepWorld(motionWorld);
    if (tick >= 600 && tick % 120 === 0) {
      clothFirstRange.min = Math.min(clothFirstRange.min, clothLeftFirst.position.x);
      clothFirstRange.max = Math.max(clothFirstRange.max, clothLeftFirst.position.x);
      clothSecondRange.min = Math.min(clothSecondRange.min, clothLeftSecond.position.x);
      clothSecondRange.max = Math.max(clothSecondRange.max, clothLeftSecond.position.x);
      ropeRange.min = Math.min(ropeRange.min, ropeFreeEnd.position.x);
      ropeRange.max = Math.max(ropeRange.max, ropeFreeEnd.position.x);
      loopRange.min = Math.min(loopRange.min, loopBottom.position.x);
      loopRange.max = Math.max(loopRange.max, loopBottom.position.x);
      if (motionRope[0].position.x !== ropeTopStart.x || motionRope[0].position.y !== ropeTopStart.y) {
        throw new Error("opening rope top did not hold its position during wind motion");
      }
      if (motionLoop[0].position.x !== loopTopStart.x || motionLoop[0].position.y !== loopTopStart.y) {
        throw new Error("opening soft-body loop top did not hold its position during wind motion");
      }
      let minLoopX = Infinity;
      let maxLoopX = -Infinity;
      let minLoopY = Infinity;
      let maxLoopY = -Infinity;
      for (const particle of motionLoop) {
        minLoopX = Math.min(minLoopX, particle.position.x);
        maxLoopX = Math.max(maxLoopX, particle.position.x);
        minLoopY = Math.min(minLoopY, particle.position.y);
        maxLoopY = Math.max(maxLoopY, particle.position.y);
      }
      if (!(maxLoopX - minLoopX > 40) || !(maxLoopY - minLoopY > 40)) {
        throw new Error("opening soft-body loop ring width or height fell to 40 pixels or less during wind motion");
      }
      if (motionWorld.constraints.length !== 230) {
        throw new Error("opening world constraints changed during wind motion");
      }
      for (const constraint of motionWorld.constraints) {
        const stretch = Math.abs(distance(constraint.a.position, constraint.b.position) - constraint.rest);
        if (stretch > 2) throw new Error(`constraint stretched ${stretch} pixels from rest during wind motion`);
      }
    }
  }
  if (!(clothFirstRange.max - clothFirstRange.min > 20)) {
    throw new Error("first cloth patch bottom-left particle did not move in the wind");
  }
  if (!(clothSecondRange.max - clothSecondRange.min > 20)) {
    throw new Error("second cloth patch bottom-left particle did not move in the wind");
  }
  if (!(ropeRange.max - ropeRange.min > 10)) {
    throw new Error("rope free last particle did not move in the wind");
  }
  if (!(loopRange.max - loopRange.min > 8)) {
    throw new Error("soft-body loop bottom particle did not move in the wind");
  }
}

const presetNames = PRESETS.map((preset) => preset.name);
if (PRESETS.length !== 6 || new Set(presetNames).size !== PRESETS.length) {
  throw new Error("presets are not six uniquely named entries");
}
if (PRESETS[0].name !== "Opening") throw new Error("the opening preset is not first");
if (!presetNames.includes("Stress")) throw new Error("the Stress preset is missing");

function buildPreset(preset, width, height) {
  const world = createWorld(SEED, width, height);
  preset.build(world);
  return world;
}

for (const preset of PRESETS) {
  const left = buildPreset(preset, 960, 540);
  const right = buildPreset(preset, 960, 540);
  if (left.particles.length + left.bodies.length === 0) {
    throw new Error(`preset ${preset.name} built an empty scene`);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} positions differ between two builds`);
  }
}

const stress = buildPreset(PRESETS.find((preset) => preset.name === "Stress"), 960, 540);
if (stress.bodies.length !== 2000) throw new Error(`Stress built ${stress.bodies.length} bodies`);
{
  const stressStart = snapshot(stress);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(stress);
  let maxBodyDisplacement = 0;
  for (let index = 0; index < stress.bodies.length; index += 1) {
    const body = stress.bodies[index];
    const start = stressStart.bodies[index];
    maxBodyDisplacement = Math.max(
      maxBodyDisplacement,
      Math.hypot(body.position.x - start.x, body.position.y - start.y),
    );
    if (
      body.position.x < 0 ||
      body.position.x > 960 ||
      body.position.y < 0 ||
      body.position.y > 540
    ) {
      throw new Error("a Stress body left the world bounds");
    }
  }
  if (maxBodyDisplacement < 20) {
    throw new Error(`Stress bodies moved ${maxBodyDisplacement} px in 600 ticks`);
  }
}

const resetPreset = PRESETS.find((preset) => preset.name === "Cloth drape");
const built = buildPreset(resetPreset, 960, 540);
const tickZero = snapshot(built);
for (let tick = 0; tick < 600; tick += 1) stepWorld(built);
{
  let maxParticleDisplacement = 0;
  for (let index = 0; index < built.particles.length; index += 1) {
    const position = built.particles[index].position;
    const start = tickZero.particles[index];
    maxParticleDisplacement = Math.max(
      maxParticleDisplacement,
      Math.hypot(position.x - start.x, position.y - start.y),
    );
  }
  if (maxParticleDisplacement < 20) {
    throw new Error(`Cloth drape moved ${maxParticleDisplacement} px in 600 ticks`);
  }
}
{
  const ropePreset = PRESETS.find((preset) => preset.name === "Rope drop");
  const rope = buildPreset(ropePreset, 960, 540);
  if (rope.particles.length !== 18) {
    throw new Error(`Rope drop built ${rope.particles.length} particles`);
  }
  const ropeStart = snapshot(rope);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(rope);
  let maxRopeDisplacement = 0;
  for (let index = 0; index < rope.particles.length; index += 1) {
    const position = rope.particles[index].position;
    const start = ropeStart.particles[index];
    maxRopeDisplacement = Math.max(
      maxRopeDisplacement,
      Math.hypot(position.x - start.x, position.y - start.y),
    );
  }
  if (maxRopeDisplacement < 20) {
    throw new Error(`Rope drop moved ${maxRopeDisplacement} px in 600 ticks`);
  }
}
{
  const stackPreset = PRESETS.find((preset) => preset.name === "Stack corner");
  const stack = buildPreset(stackPreset, 960, 540);
  if (stack.bodies.length !== 8) {
    throw new Error(`Stack corner built ${stack.bodies.length} bodies`);
  }
  const stackStart = snapshot(stack);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(stack);
  if (JSON.stringify(snapshot(stack)) !== JSON.stringify(stackStart)) {
    throw new Error("Stack corner bodies moved during 600 ticks");
  }
  for (const stackBody of stack.bodies) {
    if (
      stackBody.position.x < 0 ||
      stackBody.position.x > 960 ||
      stackBody.position.y < 0 ||
      stackBody.position.y > 540
    ) {
      throw new Error("a Stack corner body left the world bounds");
    }
  }
}
const rebuilt = buildPreset(resetPreset, 960, 540);
if (rebuilt.tick !== 0) throw new Error("a rebuilt preset did not start at tick zero");
if (JSON.stringify(tickZero) !== JSON.stringify(snapshot(rebuilt))) {
  throw new Error("a rebuild after 600 ticks differs from the preset tick zero positions");
}

const savedPreset = PRESETS.find((preset) => preset.name === "Opening");
const savedWorld = buildPreset(savedPreset, 960, 540);
for (let tick = 0; tick < 5; tick += 1) stepWorld(savedWorld);
savedWorld.settings.gravityY = 500;
savedWorld.settings.extraSetting = "kept";
savedWorld.particles[0].extraParticle = "kept";
savedWorld.constraints[0].extraConstraint = "kept";
savedWorld.bodies[0].extraBody = "kept";
const transientTarget = savedWorld.particles[0];
savedWorld.grab = { target: transientTarget, point: { x: 10, y: 10 } };
recordEvent(savedWorld, { type: "pin", targetId: savedWorld.particles[0].id });
if (savedWorld.recordedEvents.length === 0) throw new Error("no event was recorded for the save check");
const savedRecord = serializeWorld(savedWorld);
if (savedRecord.version !== 1) throw new Error("serialized scenario version is not 1");
for (const key of ["grab", "recordedEvents", "rng", "width", "height", "paused"]) {
  if (key in savedRecord) throw new Error(`serialized world carries ${key}`);
}
const savedParticleIds = new Set(savedWorld.particles.map((particle) => particle.id));
if (savedRecord.constraints.length !== savedWorld.constraints.length || savedRecord.constraints.length === 0) {
  throw new Error("serialized constraints do not match the world constraints");
}
for (let index = 0; index < savedRecord.constraints.length; index += 1) {
  const constraint = savedRecord.constraints[index];
  const source = savedWorld.constraints[index];
  if (!savedParticleIds.has(constraint.a) || !savedParticleIds.has(constraint.b)) {
    throw new Error("serialized constraint endpoints are not particle ids");
  }
  if (constraint.rest !== source.rest) throw new Error("serialized constraint rest length changed");
}
if (savedRecord.settings.gravityY !== 500) throw new Error("serialized settings lost the changed value");
if (
  savedRecord.settings.extraSetting !== "kept" ||
  savedRecord.particles[0].extraParticle !== "kept" ||
  savedRecord.constraints[0].extraConstraint !== "kept" ||
  savedRecord.bodies[0].extraBody !== "kept"
) {
  throw new Error("serialization dropped an extra plain field");
}
const parsedRecord = JSON.parse(JSON.stringify(savedRecord));
if (JSON.stringify(parsedRecord) !== JSON.stringify(savedRecord)) {
  throw new Error("scenario record does not round trip through JSON");
}
if (
  parsedRecord.settings.extraSetting !== "kept" ||
  parsedRecord.particles[0].extraParticle !== "kept" ||
  parsedRecord.constraints[0].extraConstraint !== "kept" ||
  parsedRecord.bodies[0].extraBody !== "kept"
) {
  throw new Error("JSON round trip dropped an extra plain field");
}
const loadedWorld = deserializeWorld(parsedRecord, 960, 540);
if (loadedWorld.grab !== null || loadedWorld.recordedEvents.length !== 0) {
  throw new Error("a loaded world kept transient grab or recorded events");
}
if (
  loadedWorld.seed !== savedWorld.seed ||
  loadedWorld.tick !== savedWorld.tick ||
  loadedWorld.nextId !== savedWorld.nextId ||
  loadedWorld.settings.gravityY !== 500 ||
  loadedWorld.width !== 960 ||
  loadedWorld.height !== 540
) {
  throw new Error("a loaded world lost seed, tick, nextId, settings or dimensions");
}
if (
  loadedWorld.particles.length !== savedWorld.particles.length ||
  loadedWorld.bodies.length !== savedWorld.bodies.length ||
  JSON.stringify(snapshot(loadedWorld)) !== JSON.stringify(snapshot(savedWorld))
) {
  throw new Error("a loaded world differs in entity counts or positions");
}
if (loadedWorld.constraints.length !== savedWorld.constraints.length) {
  throw new Error("a loaded world differs in constraint count");
}
for (let index = 0; index < loadedWorld.constraints.length; index += 1) {
  const constraint = loadedWorld.constraints[index];
  const source = savedWorld.constraints[index];
  if (
    !loadedWorld.particles.includes(constraint.a) ||
    !loadedWorld.particles.includes(constraint.b) ||
    constraint.a.id !== source.a.id ||
    constraint.b.id !== source.b.id ||
    constraint.rest !== source.rest
  ) {
    throw new Error("a loaded constraint does not resolve its endpoint objects or rest length");
  }
}
if (
  loadedWorld.settings.extraSetting !== "kept" ||
  loadedWorld.particles[0].extraParticle !== "kept" ||
  loadedWorld.constraints[0].extraConstraint !== "kept" ||
  loadedWorld.bodies[0].extraBody !== "kept"
) {
  throw new Error("a loaded world dropped an extra plain field");
}
savedWorld.grab = null;
for (let tick = 0; tick < 30; tick += 1) {
  stepWorld(savedWorld);
  stepWorld(loadedWorld);
}
if (JSON.stringify(snapshot(savedWorld)) !== JSON.stringify(snapshot(loadedWorld))) {
  throw new Error("a loaded world diverged from its source after stepping");
}

const badRecordCases = [
  [
    "a version other than 1",
    (bad) => {
      bad.version = 2;
    },
  ],
  [
    "a missing particles array",
    (bad) => {
      delete bad.particles;
    },
  ],
  [
    "a missing settings.gravityY",
    (bad) => {
      delete bad.settings.gravityY;
    },
  ],
  [
    "a non-finite settings.gravityY",
    (bad) => {
      bad.settings.gravityY = null;
    },
  ],
  [
    "a constraint endpoint that names no particle",
    (bad) => {
      bad.constraints[0].a = 999999;
    },
  ],
  [
    "a duplicate particle id",
    (bad) => {
      bad.particles[1].id = bad.particles[0].id;
    },
  ],
  [
    "a duplicate body id",
    (bad) => {
      bad.bodies[1].id = bad.bodies[0].id;
    },
  ],
  [
    "a body id that names an existing particle",
    (bad) => {
      bad.bodies[0].id = bad.particles[0].id;
    },
  ],
];
for (const [label, mutate] of badRecordCases) {
  const bad = JSON.parse(JSON.stringify(savedRecord));
  mutate(bad);
  let threw = false;
  try {
    deserializeWorld(bad, 960, 540);
  } catch (error) {
    threw = error instanceof Error && error.message.length > 0;
  }
  if (!threw) throw new Error(`deserializeWorld did not throw for ${label}`);
}

{
  const polygonRecordWorld = createWorld(SEED, 960, 540);
  const polygonBody = makeConvexPolygon(polygonRecordWorld, { x: 300, y: 200 }, squareVertices);
  const polygonRecord = JSON.parse(JSON.stringify(serializeWorld(polygonRecordWorld)));
  const loadedPolygonWorld = deserializeWorld(polygonRecord, 960, 540);
  const loadedPolygonBody = loadedPolygonWorld.bodies.find((body) => body.id === polygonBody.id);
  if (loadedPolygonBody === undefined || loadedPolygonBody.kind !== "polygon") {
    throw new Error("a loaded world lost its polygon body");
  }
  for (let tick = 0; tick < 5; tick += 1) {
    stepWorld(polygonRecordWorld);
    stepWorld(loadedPolygonWorld);
  }
  if (JSON.stringify(snapshot(polygonRecordWorld)) !== JSON.stringify(snapshot(loadedPolygonWorld))) {
    throw new Error("a loaded polygon world diverged from its source after stepping");
  }
  const shortPolygon = JSON.parse(JSON.stringify(polygonRecord));
  shortPolygon.bodies.find((body) => body.id === polygonBody.id).vertices = [{ x: 0, y: 0 }];
  const badPolygonPoint = JSON.parse(JSON.stringify(polygonRecord));
  badPolygonPoint.bodies.find((body) => body.id === polygonBody.id).vertices[2].x = null;
  const missingRadius = JSON.parse(JSON.stringify(polygonRecord));
  delete missingRadius.bodies[0].radius;
  const unknownKind = JSON.parse(JSON.stringify(polygonRecord));
  unknownKind.bodies[0].kind = "unknown";
  for (const [label, record] of [
    ["a polygon with fewer than three vertices", shortPolygon],
    ["a polygon vertex without finite coordinates", badPolygonPoint],
    ["a circle without a finite radius", missingRadius],
    ["a body with an unknown kind", unknownKind],
  ]) {
    let polygonThrew = false;
    try {
      deserializeWorld(record, 960, 540);
    } catch (error) {
      polygonThrew = error instanceof Error && error.message.length > 0;
    }
    if (!polygonThrew) throw new Error(`deserializeWorld did not throw for ${label}`);
  }
}

const scenarioRecord = serializeScenario(savedWorld, true, "Opening");
if (
  scenarioRecord.paused !== true ||
  scenarioRecord.version !== 1 ||
  scenarioRecord.preset !== "Opening"
) {
  throw new Error("serializeScenario did not carry the paused state and preset beside the world record");
}
const loadedScenario = deserializeScenario(JSON.parse(JSON.stringify(scenarioRecord)), 960, 540);
if (
  loadedScenario.paused !== true ||
  loadedScenario.world.tick !== savedWorld.tick ||
  loadedScenario.preset !== "Opening"
) {
  throw new Error("deserializeScenario did not round trip the paused state, preset and world");
}
const missingPaused = JSON.parse(JSON.stringify(scenarioRecord));
delete missingPaused.paused;
let pausedThrew = false;
try {
  deserializeScenario(missingPaused, 960, 540);
} catch (error) {
  pausedThrew = error instanceof Error && error.message.length > 0;
}
if (!pausedThrew) throw new Error("deserializeScenario accepted a record with no paused flag");
let badPausedThrew = false;
try {
  deserializeScenario({ ...JSON.parse(JSON.stringify(scenarioRecord)), paused: "yes" }, 960, 540);
} catch (error) {
  badPausedThrew = error instanceof Error && error.message.length > 0;
}
if (!badPausedThrew) throw new Error("deserializeScenario accepted a non-boolean paused flag");
{
  const unknownPresetRecord = JSON.parse(JSON.stringify(scenarioRecord));
  unknownPresetRecord.preset = "Missing preset";
  let unknownPresetThrew = false;
  try {
    deserializeScenario(unknownPresetRecord, 960, 540);
  } catch (error) {
    unknownPresetThrew = error instanceof Error && error.message.length > 0;
  }
  if (!unknownPresetThrew) throw new Error("deserializeScenario accepted an unknown preset name");
  const missingPresetRecord = JSON.parse(JSON.stringify(scenarioRecord));
  delete missingPresetRecord.preset;
  let missingPresetThrew = false;
  try {
    deserializeScenario(missingPresetRecord, 960, 540);
  } catch (error) {
    missingPresetThrew = error instanceof Error && error.message.length > 0;
  }
  if (!missingPresetThrew) throw new Error("deserializeScenario accepted a record with no preset");
}
const replayLive = buildPreset(PRESETS.find((preset) => preset.name === "Opening"), 960, 540);
const replayLoose = replayLive.particles.find((particle) => !particle.pinned);
recordEvent(replayLive, { type: "pin", targetId: replayLoose.id });
for (let tick = 0; tick < 10; tick += 1) stepWorld(replayLive);
recordEvent(replayLive, { type: "unpin", targetId: replayLoose.id });
for (let tick = 0; tick < 20; tick += 1) stepWorld(replayLive);
const replayRecord = {
  seed: replayLive.seed,
  preset: "Opening",
  events: replayLive.recordedEvents.map((event) => ({ ...event })),
};
const replayed = replayScenario(replayRecord, 960, 540, replayLive.tick);
if (replayed.tick !== replayLive.tick) throw new Error("a replay did not reach the checked tick");
if (JSON.stringify(snapshot(replayed)) !== JSON.stringify(snapshot(replayLive))) {
  throw new Error("a replay differs from the live run at the checked tick");
}
const singleClock = { accumulator: 0 };
const singleWorld = createWorld(SEED, 960, 540);
for (let frame = 0; frame < 600; frame += 1) {
  advanceClock(singleClock, FIXED_DT, () => stepWorld(singleWorld));
}
const batchClock = { accumulator: 0 };
const batchWorld = createWorld(SEED, 960, 540);
for (let frame = 0; frame < 120; frame += 1) {
  advanceClock(batchClock, 5 * FIXED_DT, () => stepWorld(batchWorld));
}
if (singleWorld.tick !== batchWorld.tick) throw new Error("elapsed batching changed the tick count");
const singleSnapshot = snapshot(singleWorld);
const batchSnapshot = snapshot(batchWorld);
for (let index = 0; index < singleSnapshot.particles.length; index += 1) {
  if (JSON.stringify(singleSnapshot.particles[index]) !== JSON.stringify(batchSnapshot.particles[index])) {
    throw new Error(`batched particles differ at tick ${singleWorld.tick}`);
  }
}
for (let index = 0; index < singleSnapshot.bodies.length; index += 1) {
  if (JSON.stringify(singleSnapshot.bodies[index]) !== JSON.stringify(batchSnapshot.bodies[index])) {
    throw new Error(`batched bodies differ at tick ${singleWorld.tick}`);
  }
}

const capClock = { accumulator: 0 };
let capTicks = 0;
const capReturned = advanceClock(capClock, 0.25, () => {
  capTicks += 1;
});
if (capReturned !== MAX_CATCHUP_TICKS || capTicks !== MAX_CATCHUP_TICKS) {
  throw new Error("one 0.25 second frame did not run exactly MAX_CATCHUP_TICKS ticks");
}
if (advanceClock(capClock, 0, () => {}) !== 0) throw new Error("a capped frame kept leftover time");

const stats = { stepMs: 0, samples: [] };
for (let value = 1; value <= 70; value += 1) {
  recordStepMs(stats, value);
  if (value === 4 && (stats.stepMs !== 2.5 || stats.samples.length !== 4)) {
    throw new Error("floating step mean is wrong");
  }
}
if (stats.samples.length !== 60 || stats.stepMs !== 40.5) {
  throw new Error("step mean does not keep the last 60 samples");
}

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const controlTags = [...html.matchAll(/<(button|select|input)\b([^>]*)>/gi)];
if (controlTags.length === 0) throw new Error("index.html contains no control elements");
const labels = new Map();
for (const label of html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label\s*>/gi)) {
  const forMatch = /\bfor\s*=\s*(["'])(.*?)\1/i.exec(label[1]);
  if (forMatch) {
    labels.set(forMatch[2].trim(), label[2].replace(/<[^>]*>/g, "").trim());
  }
}
for (const match of controlTags) {
  const tagName = match[1].toLowerCase();
  const labelMatch = /\baria-label\s*=\s*(["'])(.*?)\1/i.exec(match[2]);
  const ariaLabel = labelMatch ? labelMatch[2].trim() : "";
  let text = "";
  if (tagName === "button") {
    const after = html.slice(match.index + match[0].length);
    const end = after.search(/<\/button\s*>/i);
    if (end !== -1) text = after.slice(0, end).replace(/<[^>]*>/g, "").trim();
  }
  const idMatch = /\bid\s*=\s*(["'])(.*?)\1/i.exec(match[2]);
  const controlId = idMatch ? idMatch[2].trim() : "";
  const labelText = controlId === "" ? "" : (labels.get(controlId) ?? "");
  if (ariaLabel === "" && text === "" && labelText === "") {
    throw new Error(`index.html ${tagName} has no accessible name`);
  }
}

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
  "#3a3c5a",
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
const circleFrom = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
const circleNear = { kind: "circle", center: { x: 12, y: 0 }, radius: 10 };
const circleFar = { kind: "circle", center: { x: 25, y: 0 }, radius: 10 };
const contactSquare = {
  kind: "polygon",
  points: [
    { x: -10, y: -10 },
    { x: 10, y: -10 },
    { x: 10, y: 10 },
    { x: -10, y: 10 },
  ],
};
const squareNear = {
  kind: "polygon",
  points: [
    { x: 5, y: -10 },
    { x: 25, y: -10 },
    { x: 25, y: 10 },
    { x: 5, y: 10 },
  ],
};
const squareFar = {
  kind: "polygon",
  points: [
    { x: 15, y: -10 },
    { x: 35, y: -10 },
    { x: 35, y: 10 },
    { x: 15, y: 10 },
  ],
};
const box = {
  kind: "polygon",
  points: [
    { x: -5, y: -10 },
    { x: 5, y: -10 },
    { x: 5, y: 10 },
    { x: -5, y: 10 },
  ],
};
const circleAgainstBox = { kind: "circle", center: { x: -8, y: 0 }, radius: 5 };
const circleOutsideBox = { kind: "circle", center: { x: -12, y: 0 }, radius: 5 };
const contactCases = [
  ["circle pair contact", circleFrom, circleNear, { x: 1, y: 0 }, 8],
  ["separated circle pair", circleFrom, circleFar, null],
  ["polygon pair contact", contactSquare, squareNear, { x: 1, y: 0 }, 5],
  ["separated polygon pair", contactSquare, squareFar, null],
  ["circle-polygon contact", circleAgainstBox, box, { x: 1, y: 0 }, 2],
  ["polygon-circle contact", box, circleAgainstBox, { x: -1, y: 0 }, 2],
  ["separated circle and polygon", circleOutsideBox, box, null],
  [
    "contained circle contact",
    { kind: "circle", center: { x: 0, y: 0 }, radius: 5 },
    {
      kind: "polygon",
      points: [
        { x: -50, y: -50 },
        { x: 50, y: -50 },
        { x: 50, y: 50 },
        { x: -50, y: 50 },
      ],
    },
    { x: 0, y: 1 },
    55,
  ],
  [
    "contained polygon contact",
    {
      kind: "polygon",
      points: [
        { x: -5, y: -5 },
        { x: 5, y: -5 },
        { x: 5, y: 5 },
        { x: -5, y: 5 },
      ],
    },
    {
      kind: "polygon",
      points: [
        { x: -50, y: -50 },
        { x: 50, y: -50 },
        { x: 50, y: 50 },
        { x: -50, y: 50 },
      ],
    },
    { x: 0, y: 1 },
    55,
  ],
];
for (const [label, outlineA, outlineB, normal, depth] of contactCases) {
  const contact = outlineContact(outlineA, outlineB);
  if (normal === null) {
    if (contact !== null) throw new Error(`${label} reported a contact`);
    continue;
  }
  if (contact === null) throw new Error(`${label} produced no contact`);
  if (Math.abs(contact.normal.x - normal.x) > 1e-9 || Math.abs(contact.normal.y - normal.y) > 1e-9) {
    throw new Error(`${label} normal is wrong`);
  }
  if (Math.abs(contact.depth - depth) > 1e-9) throw new Error(`${label} depth is wrong`);
}

const overlap = createWorld(SEED, 960, 540);
const seedCircle = overlap.bodies[0];
seedCircle.sleeping = true;
makeFallingCircle(overlap, { x: seedCircle.position.x, y: seedCircle.position.y }, 18);
overlap.bodies[3].sleeping = true;
stepWorld(overlap);
const added = overlap.bodies[3];
const pairFound =
  overlap.candidatePairs.some((pair) => pair.a === seedCircle && pair.b === added) &&
  overlap.contacts.some((entry) => entry.a === seedCircle && entry.b === added);
if (!pairFound) throw new Error("stepWorld did not report the overlapping pair as a candidate and a contact");
const overlapped = overlap.contacts.find((entry) => entry.a === seedCircle && entry.b === added);
if (!(overlapped.depth > 0)) throw new Error("contact depth is not positive");
if (Math.abs(Math.hypot(overlapped.normal.x, overlapped.normal.y) - 1) > 1e-9) {
  throw new Error("contact normal is not unit length");
}

const polygonWorld = createWorld(SEED, 960, 540);
const polygonA = makeConvexPolygon(polygonWorld, { x: 200, y: 300 }, squareVertices);
const polygonB = makeConvexPolygon(polygonWorld, { x: 215, y: 300 }, squareVertices);
const polygonC = makeConvexPolygon(polygonWorld, { x: 420, y: 300 }, squareVertices);
const polygonCircle = makeFallingCircle(polygonWorld, { x: 408, y: 300 }, 5);
polygonA.sleeping = true;
polygonB.sleeping = true;
polygonC.sleeping = true;
polygonCircle.sleeping = true;
stepWorld(polygonWorld);
if (!polygonWorld.candidatePairs.some((pair) => pair.a === polygonA && pair.b === polygonB)) {
  throw new Error("stepWorld did not report the overlapping polygon pair as a candidate");
}
if (!polygonWorld.candidatePairs.some((pair) => pair.a === polygonC && pair.b === polygonCircle)) {
  throw new Error("stepWorld did not report the overlapping polygon and circle as a candidate");
}
const polygonPairContact = polygonWorld.contacts.find((entry) => entry.a === polygonA && entry.b === polygonB);
if (polygonPairContact === undefined) throw new Error("stepWorld reported no polygon-polygon contact");
if (Math.abs(polygonPairContact.normal.x - 1) > 1e-9 || Math.abs(polygonPairContact.normal.y) > 1e-9) {
  throw new Error("polygon-polygon contact normal is wrong");
}
if (Math.abs(polygonPairContact.depth - 5) > 1e-9) throw new Error("polygon-polygon contact depth is wrong");
const polygonCircleContact = polygonWorld.contacts.find((entry) => entry.a === polygonC && entry.b === polygonCircle);
if (polygonCircleContact === undefined) throw new Error("stepWorld reported no polygon-circle contact");
if (Math.abs(polygonCircleContact.normal.x + 1) > 1e-9 || Math.abs(polygonCircleContact.normal.y) > 1e-9) {
  throw new Error("polygon-circle contact normal is wrong");
}
if (Math.abs(polygonCircleContact.depth - 3) > 1e-9) throw new Error("polygon-circle contact depth is wrong");

const candidateCounts = {};
for (const count of [256, 512]) {
  const side = Math.ceil(Math.sqrt(count)) * CELL_SIZE;
  const spread = createWorld(SEED, side, side);
  for (let index = 0; index < count; index += 1) {
    const position = { x: spread.rng.next() * side, y: spread.rng.next() * side };
    makeFallingCircle(spread, position, 8);
  }
  rebuildSpatialHash(spread);
  candidateCounts[count] = spread.candidatePairs.length;
}
if (!(candidateCounts[256] > 0)) throw new Error("spatial hash reported no candidate pairs for 256 bodies");
if (!(candidateCounts[512] > candidateCounts[256])) {
  throw new Error("candidate pairs did not grow with body count");
}
if (candidateCounts[512] > 3 * candidateCounts[256]) {
  throw new Error("candidate pairs grew faster than linearly with body count");
}

const CONTACT_TOLERANCE = 1e-6;
let heldContact = false;

{
  const seenColors = new Set();
  for (const material of Object.values(MATERIALS)) {
    if (material.color === "#232434") throw new Error("a material color matches the page background");
    if (seenColors.has(material.color)) throw new Error(`material color ${material.color} is not distinct`);
    seenColors.add(material.color);
  }
  const world = createWorld(SEED, 960, 540);
  for (const name of ["toString", "constructor", "__proto__"]) {
    let circleThrew = false;
    try {
      makeFallingCircle(world, { x: 100, y: 100 }, 5, 1, name);
    } catch (error) {
      circleThrew = error.message.startsWith("unknown material:");
    }
    if (!circleThrew) {
      throw new Error(`makeFallingCircle did not reject the inherited material key ${name}`);
    }
    let polygonThrew = false;
    try {
      makeConvexPolygon(world, { x: 100, y: 100 }, squareVertices, 1, name);
    } catch (error) {
      polygonThrew = error.message.startsWith("unknown material:");
    }
    if (!polygonThrew) {
      throw new Error(`makeConvexPolygon did not reject the inherited material key ${name}`);
    }
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const defaultCircle = makeFallingCircle(world, { x: 200, y: 200 }, 10);
  const rubberCircle = makeFallingCircle(world, { x: 220, y: 200 }, 10, 1, "rubber");
  defaultCircle.velocity.x = 100;
  stepWorld(world);
  if (Math.abs(defaultCircle.velocity.x - 10) > 1e-6) {
    throw new Error("default circle velocity in the restitution pair is wrong");
  }
  if (Math.abs(rubberCircle.velocity.x - 90) > 1e-6) {
    throw new Error("rubber circle velocity in the restitution pair is wrong");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const defaultCircle = makeFallingCircle(world, { x: 200, y: 200 - 500 / 240 }, 10);
  const rubberCircle = makeFallingCircle(world, { x: 220, y: 200 }, 10, 1, "rubber");
  defaultCircle.velocity.x = 100;
  defaultCircle.velocity.y = 500;
  stepWorld(world);
  if (
    Math.abs(defaultCircle.velocity.x - 10) > 1e-6 ||
    Math.abs(defaultCircle.velocity.y - 446) > 1e-6
  ) {
    throw new Error("default circle velocity in the friction pair is wrong");
  }
  if (
    Math.abs(rubberCircle.velocity.x - 90) > 1e-6 ||
    Math.abs(rubberCircle.velocity.y - 54) > 1e-6
  ) {
    throw new Error("rubber circle velocity in the friction pair is wrong");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const polygonBody = makeConvexPolygon(world, { x: 5, y: 300 }, squareVertices);
  polygonBody.velocity.x = -100;
  stepWorld(world);
  if (Math.abs(polygonBody.velocity.x - 20) > 1e-6) {
    throw new Error("polygon wall contact velocity is wrong");
  }
  if (outlineBounds(bodyOutline(polygonBody)).minX < 0) {
    throw new Error("polygon crossed the left wall");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const rectangle = makeConvexPolygon(
    world,
    { x: 480, y: 500 },
    [
      { x: -15, y: -5 },
      { x: 15, y: -5 },
      { x: 15, y: 5 },
      { x: -15, y: 5 },
    ],
  );
  rectangle.angle = Math.PI / 6;
  rectangle.position.y += world.height - outlineBounds(bodyOutline(rectangle)).maxY;
  rectangle.velocity.y = 50;
  stepWorld(world);
  if (!(rectangle.angularVelocity < 0)) {
    throw new Error("off-center floor impulse did not spin the rectangle");
  }
  if (!(rectangle.angle < Math.PI / 6)) {
    throw new Error("off-center floor impulse did not turn the rectangle");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  const bottom = makeConvexPolygon(world, { x: 480, y: 500 }, squareVertices);
  const middle = makeConvexPolygon(world, { x: 480, y: 475 }, squareVertices);
  const top = makeConvexPolygon(world, { x: 480, y: 450 }, squareVertices);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(world);
  if (!bottom.sleeping || !middle.sleeping || !top.sleeping) {
    throw new Error("stacked polygons did not sleep");
  }
  if (Math.abs(bottom.position.y - 530) > 0.5) {
    throw new Error("bottom stacked polygon did not settle at 530");
  }
  if (Math.abs(middle.position.y - 510) > 0.5) {
    throw new Error("middle stacked polygon did not settle at 510");
  }
  if (Math.abs(top.position.y - 490) > 0.5) {
    throw new Error("top stacked polygon did not settle at 490");
  }
  const resting = [bottom, middle, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [bottom, middle, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("a sleeping stacked polygon moved");
    }
  }
  const mover = makeFallingCircle(world, { x: 464, y: 530 }, 10);
  mover.velocity.x = 200;
  stepWorld(world);
  if (bottom.sleeping) throw new Error("moving circle did not wake the bottom stacked polygon");
}

{
  const world = createWorld(SEED, 960, 540);
  const base = makeConvexPolygon(
    world,
    { x: 700, y: 525 },
    [
      { x: -50, y: -10 },
      { x: 50, y: -10 },
      { x: 50, y: 10 },
      { x: -50, y: 10 },
    ],
  );
  const top = makeConvexPolygon(
    world,
    { x: 740, y: 505 },
    [
      { x: -5, y: -5 },
      { x: 5, y: -5 },
      { x: 5, y: 5 },
      { x: -5, y: 5 },
    ],
  );
  for (let tick = 0; tick < 1200; tick += 1) stepWorld(world);
  if (!base.sleeping || !top.sleeping) {
    throw new Error("off-center top polygon stack did not sleep");
  }
  if (Math.abs(base.position.y - 530) > 0.5) {
    throw new Error("off-center base polygon did not settle at 530");
  }
  if (Math.abs(top.position.y - 515) > 0.5) {
    throw new Error("off-center top polygon did not settle at 515");
  }
  const resting = [base, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [base, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("an off-center top sleeping polygon moved");
    }
  }
}

{
  const world = createWorld(SEED, 960, 540);
  const vertices = [
    { x: -50, y: -10 },
    { x: 50, y: -10 },
    { x: 50, y: 10 },
    { x: -50, y: 10 },
  ];
  const bottom = makeConvexPolygon(world, { x: 700, y: 525 }, vertices);
  const top = makeConvexPolygon(world, { x: 710, y: 500 }, vertices);
  for (let tick = 0; tick < 1200; tick += 1) stepWorld(world);
  if (!bottom.sleeping || !top.sleeping) {
    throw new Error("offset rectangle stack did not sleep");
  }
  if (Math.abs(bottom.position.y - 530) > 0.5) {
    throw new Error("offset bottom rectangle did not settle at 530");
  }
  if (Math.abs(top.position.y - 510) > 0.5) {
    throw new Error("offset top rectangle did not settle at 510");
  }
  const resting = [bottom, top].map((item) => ({ ...item.position }));
  for (let tick = 0; tick < 30; tick += 1) stepWorld(world);
  const stack = [bottom, top];
  for (let index = 0; index < stack.length; index += 1) {
    if (
      Math.abs(stack[index].position.x - resting[index].x) > 1e-9 ||
      Math.abs(stack[index].position.y - resting[index].y) > 1e-9
    ) {
      throw new Error("an offset sleeping rectangle moved");
    }
  }
}

{
  const { stepRigidBodies } = await import("./js/bodies.js");
  const world = createWorld(SEED, 960, 540);
  const body = world.bodies[0];
  body.sleeping = true;
  body.velocity.x = 0;
  body.velocity.y = 0;
  body.angularVelocity = 0;
  body.restTimer = 0;
  world.grab = { target: body, point: { x: body.position.x, y: body.position.y } };
  stepRigidBodies(world, 1 / 240);
  if (body.sleeping || body.restTimer !== 0) {
    throw new Error("exported body step did not wake a sleeping grabbed body");
  }
}

{
  const world = createWorld(SEED, 960, 540);
  world.settings.gravityY = 0;
  world.settings.damping = 1;
  const heldBody = makeFallingCircle(world, { x: 200, y: 200 }, 18);
  const otherBody = makeFallingCircle(world, { x: 260, y: 200 }, 18, 1000);
  world.grab = { target: heldBody, point: { x: 300, y: 200 } };
  for (let tick = 0; tick < 120; tick += 1) {
    stepWorld(world);
    const contact = outlineContact(bodyOutline(heldBody), bodyOutline(otherBody));
    if (contact !== null && contact.depth > CONTACT_TOLERANCE) {
      throw new Error("held body overlapped another body past the contact tolerance");
    }
    if (heldBody.sleeping) throw new Error("held body fell asleep");
    if (
      world.contacts.some(
        (entry) =>
          (entry.a === heldBody && entry.b === otherBody) ||
          (entry.a === otherBody && entry.b === heldBody),
      )
    ) {
      heldContact = true;
    }
  }
  if (!heldContact) throw new Error("held body never contacted the other body");
}

{
  const world = createWorld(SEED, 960, 540);
  const heldBody = world.bodies[0];
  heldBody.position.y = world.height - heldBody.radius;
  heldBody.velocity.x = 0;
  heldBody.velocity.y = 0;
  heldBody.angularVelocity = 0;
  heldBody.restTimer = 0;
  world.grab = { target: heldBody, point: { x: heldBody.position.x, y: heldBody.position.y } };
  for (let tick = 0; tick < 200; tick += 1) stepWorld(world);
  if (heldBody.sleeping) throw new Error("held body fell asleep while grabbed");
}

console.log("ok");
