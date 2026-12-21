// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides, wind, soft-body loops, ropes, seeded placement, constraint tearing, runtime pinning, cloth drape and wind motion.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { makeRope } from "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { distance } from "./js/vec2.js";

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
if (JSON.stringify(first.particles.map((particle) => particle.position)) !== JSON.stringify(second.particles.map((particle) => particle.position))) {
  throw new Error("same-seed tick zero particle positions differ");
}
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
const outline = bodyOutline(first.bodies[0]);
if (outline.kind !== "circle" || outline.radius !== first.bodies[0].radius) throw new Error("circle outline is wrong");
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
console.log("ok");
