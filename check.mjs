// Headless deterministic check for the opening world state, ids, outlines, cloth drape and settle, seeded placement, the soft-body loop, rope ends, wind, per-kind overrides, tearing, per-kind pinning, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { makeClothPatch, makeRope } from "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const kindPositions = (world, kind) =>
  world.particles.filter((particle) => particle.kind === kind).map((particle) => ({ ...particle.position }));
for (const kind of ["softBody", "rope"]) {
  if (JSON.stringify(kindPositions(first, kind)) !== JSON.stringify(kindPositions(second, kind))) {
    throw new Error(`${kind} positions differ between two builds of one seed`);
  }
}
const otherSeed = createWorld(SEED + 1, 960, 540);
for (const kind of ["softBody", "rope"]) {
  if (JSON.stringify(kindPositions(otherSeed, kind)) === JSON.stringify(kindPositions(first, kind))) {
    throw new Error(`${kind} positions did not change with the seed`);
  }
}
const pinnedAtZero = { ...first.particles.find((particle) => particle.pinned).position };
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const openingConstraints = first.constraints.length;
if (first.particles.length !== 95) throw new Error(`opening world has ${first.particles.length} particles instead of 95`);
if (first.constraints.length !== 151) {
  throw new Error(`opening world has ${first.constraints.length} constraints instead of 151`);
}
if (first.bodies.length !== 3) throw new Error(`opening world has ${first.bodies.length} bodies instead of 3`);
if (first.settings.stretchLimit !== 1.5) {
  throw new Error(`default stretch limit is ${first.settings.stretchLimit} instead of 1.5`);
}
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
if (first.constraints.length !== openingConstraints) {
  throw new Error(`default stretch limit removed ${openingConstraints - first.constraints.length} constraints`);
}
if (second.constraints.length !== openingConstraints) {
  throw new Error(`default stretch limit removed ${openingConstraints - second.constraints.length} constraints on rebuild`);
}
const pinnedAtEnd = first.particles.find((particle) => particle.pinned);
if (pinnedAtEnd.position.x !== pinnedAtZero.x || pinnedAtEnd.position.y !== pinnedAtZero.y) {
  throw new Error("a pinned particle moved from its tick-zero position");
}
for (const constraint of first.constraints) {
  const length = Math.hypot(
    constraint.b.position.x - constraint.a.position.x,
    constraint.b.position.y - constraint.a.position.y,
  );
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} is more than 2 from rest ${constraint.rest}`);
  }
}
const softAt600 = first.particles.filter((particle) => particle.kind === "softBody");
const softXsAt600 = softAt600.map((particle) => particle.position.x);
const softYsAt600 = softAt600.map((particle) => particle.position.y);
const spanXAt600 = Math.max(...softXsAt600) - Math.min(...softXsAt600);
const spanYAt600 = Math.max(...softYsAt600) - Math.min(...softYsAt600);
if (!(spanXAt600 >= 30 && spanYAt600 >= 30)) {
  throw new Error(`soft-body ring at tick 600 spans ${spanXAt600} by ${spanYAt600} instead of at least 30 by 30`);
}
for (const body of first.bodies) {
  if (!(body.position.y + body.radius < first.height - 1)) {
    throw new Error(`body ${body.id} is clipped by the bottom canvas edge`);
  }
}
const loopBottomX = softAt600[5].position.x;
const ropeEndX = first.particles.filter((particle) => particle.kind === "rope").at(-1).position.x;
const clothBottomAt600 = first.particles.filter((particle) => particle.kind === "cloth").slice(50, 60);
const clothBottomMeanAt600 = clothBottomAt600.reduce((sum, particle) => sum + particle.position.x, 0) / clothBottomAt600.length;
for (let tick = 0; tick < 240; tick += 1) {
  stepWorld(first);
}
const softAt840 = first.particles.filter((particle) => particle.kind === "softBody");
const softXsAt840 = softAt840.map((particle) => particle.position.x);
const softYsAt840 = softAt840.map((particle) => particle.position.y);
const spanXAt840 = Math.max(...softXsAt840) - Math.min(...softXsAt840);
const spanYAt840 = Math.max(...softYsAt840) - Math.min(...softYsAt840);
if (!(spanXAt840 >= 30 && spanYAt840 >= 30)) {
  throw new Error(`soft-body ring at tick 840 spans ${spanXAt840} by ${spanYAt840} instead of at least 30 by 30`);
}
if (!(Math.abs(softAt840[5].position.x - loopBottomX) > 5)) {
  throw new Error("soft-body loop bottom did not move between tick 600 and tick 840");
}
const ropeEndAt840 = first.particles.filter((particle) => particle.kind === "rope").at(-1).position.x;
if (!(Math.abs(ropeEndAt840 - ropeEndX) > 10)) {
  throw new Error("rope free end did not move between tick 600 and tick 840");
}
const clothBottomAt840 = first.particles.filter((particle) => particle.kind === "cloth").slice(50, 60);
const clothBottomMeanAt840 = clothBottomAt840.reduce((sum, particle) => sum + particle.position.x, 0) / clothBottomAt840.length;
if (!(Math.abs(clothBottomMeanAt840 - clothBottomMeanAt600) > 10)) {
  throw new Error("larger cloth patch bottom row did not move between tick 600 and tick 840");
}
if (first.constraints.length !== 151) {
  throw new Error(`first world has ${first.constraints.length} constraints at tick 840 instead of 151`);
}
for (const constraint of first.constraints) {
  const length = Math.hypot(
    constraint.b.position.x - constraint.a.position.x,
    constraint.b.position.y - constraint.a.position.y,
  );
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} at tick 840 is more than 2 from rest ${constraint.rest}`);
  }
}

const draped = createWorld(SEED, 960, 540);
draped.settings.windX = 0;
draped.settings.windY = 0;
draped.particles = [];
draped.constraints = [];
draped.bodies = [];
const drapedPatch = makeClothPatch(draped, { x: 200, y: 60 }, 6, 6, 20);
if (drapedPatch.length !== 36) throw new Error(`draped cloth patch has ${drapedPatch.length} particles instead of 36`);
if (draped.constraints.length !== 60) {
  throw new Error(`draped cloth patch has ${draped.constraints.length} constraints instead of 60`);
}
for (let tick = 0; tick < 600; tick += 1) {
  stepWorld(draped);
}
if (draped.constraints.length !== 60) {
  throw new Error(`draped cloth patch has ${draped.constraints.length} constraints instead of 60 after 600 ticks`);
}
for (const constraint of draped.constraints) {
  const length = Math.hypot(
    constraint.b.position.x - constraint.a.position.x,
    constraint.b.position.y - constraint.a.position.y,
  );
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`draped constraint length ${length} is more than 2 from rest ${constraint.rest}`);
  }
}
const drapedPositions = draped.particles.map((particle) => ({ ...particle.position }));
for (let tick = 0; tick < 120; tick += 1) {
  stepWorld(draped);
}
for (let index = 0; index < draped.particles.length; index += 1) {
  const particle = draped.particles[index];
  const moved = Math.hypot(
    particle.position.x - drapedPositions[index].x,
    particle.position.y - drapedPositions[index].y,
  );
  if (!(moved < 0.01)) {
    throw new Error(`draped particle ${index} moved ${moved} pixels over 120 settled ticks`);
  }
}

const allTorn = createWorld(SEED, 960, 540);
for (const [kind, expected] of [["cloth", 128], ["softBody", 15], ["rope", 8]]) {
  const count = allTorn.constraints.filter(
    (constraint) => constraint.a.kind === kind && constraint.b.kind === kind,
  ).length;
  if (count !== expected) throw new Error(`opening world has ${count} ${kind} constraints instead of ${expected}`);
}
if (allTorn.constraints.length !== 151) {
  throw new Error(`opening world has ${allTorn.constraints.length} constraints instead of 151`);
}
allTorn.settings.stretchLimit = 0;
stepWorld(allTorn);
if (allTorn.constraints.length !== 0) {
  throw new Error(`stretch limit 0 left ${allTorn.constraints.length} constraints instead of 0`);
}

const tear = createWorld(SEED, 960, 540);
tear.particles = [];
tear.constraints = [];
tear.bodies = [];
tear.settings.windX = 0;
tear.settings.windY = 0;
const tornRope = makeRope(tear, { x: 100, y: 100 }, 1, 20, true, true);
if (tear.constraints.length !== 1) throw new Error(`test rope has ${tear.constraints.length} constraints instead of 1`);
if (tear.constraints[0].rest !== 20) throw new Error(`test rope constraint rest is ${tear.constraints[0].rest} instead of 20`);
tornRope[1].position.y = tornRope[0].position.y + 30;
stepWorld(tear);
if (tear.constraints.length !== 1) throw new Error("a constraint at the stretch limit broke");
tornRope[1].position.y = tornRope[0].position.y + 30.1;
stepWorld(tear);
if (tear.constraints.length !== 0) throw new Error("a constraint past the stretch limit stayed");

const loopWorld = createWorld(SEED, 960, 540);
const softParticles = loopWorld.particles.filter((particle) => particle.kind === "softBody");
if (softParticles.length !== 10) throw new Error(`soft-body loop has ${softParticles.length} particles instead of 10`);
const softConstraints = loopWorld.constraints.filter(
  (constraint) => constraint.a.kind === "softBody" && constraint.b.kind === "softBody",
);
if (softConstraints.length !== 15) {
  throw new Error(`soft-body loop has ${softConstraints.length} constraints instead of 15`);
}
for (const particle of softParticles) {
  const links = softConstraints.filter((constraint) => constraint.a === particle || constraint.b === particle).length;
  if (links !== 3) throw new Error(`soft-body particle ${particle.id} touches ${links} loop constraints instead of 3`);
}
const longSoftConstraints = softConstraints.filter((constraint) => constraint.rest > 30);
if (longSoftConstraints.length !== 5) {
  throw new Error(`soft-body loop has ${longSoftConstraints.length} cross-loop constraints instead of 5`);
}
const pinnedSoft = softParticles.filter((particle) => particle.pinned);
if (pinnedSoft.length !== 1) throw new Error(`soft-body loop has ${pinnedSoft.length} pinned particles instead of 1`);
const ropeParticles = loopWorld.particles.filter((particle) => particle.kind === "rope");
if (ropeParticles.length !== 9) throw new Error(`rope has ${ropeParticles.length} particles instead of 9`);
const ropeConstraints = loopWorld.constraints.filter(
  (constraint) => constraint.a.kind === "rope" && constraint.b.kind === "rope",
);
if (ropeConstraints.length !== 8) throw new Error(`rope has ${ropeConstraints.length} constraints instead of 8`);
if (!ropeParticles[0].pinned) throw new Error("rope start particle is not pinned");
for (let index = 1; index < ropeParticles.length; index += 1) {
  if (ropeParticles[index].pinned) throw new Error(`rope particle ${index} is pinned instead of free`);
}
const endConstraintStart = loopWorld.constraints.length;
const endPinned = makeRope(loopWorld, { x: 600, y: 100 }, 3, 10, false, true);
if (endPinned.length !== 4) throw new Error(`end-pinned rope has ${endPinned.length} particles instead of 4`);
if (endPinned[0].pinned || endPinned[1].pinned || endPinned[2].pinned) {
  throw new Error("end-pinned rope pinned a non-end particle");
}
if (!endPinned[3].pinned) throw new Error("end-pinned rope did not pin its end particle");
const endConstraints = loopWorld.constraints.slice(endConstraintStart);
if (endConstraints.length !== 3) {
  throw new Error(`end-pinned rope added ${endConstraints.length} constraints instead of 3`);
}
for (const constraint of endConstraints) {
  if (constraint.rest !== 10) throw new Error(`end-pinned rope constraint rest is ${constraint.rest} instead of 10`);
}

const windy = createWorld(SEED, 960, 540);
windy.constraints = [];
windy.settings.kinds = {};
windy.settings.damping = 1;
windy.settings.gravityY = 0;
windy.settings.windX = 120;
windy.settings.windY = -60;
const blown = windy.particles.find((particle) => !particle.pinned);
const anchored = windy.particles.find((particle) => particle.pinned);
const blownStart = { ...blown.position };
const anchoredStart = { ...anchored.position };
stepWorld(windy);
if (!(blown.position.x > blownStart.x)) throw new Error("wind did not move an unpinned particle to larger x");
if (!(blown.position.y < blownStart.y)) throw new Error("wind did not move an unpinned particle to smaller y");
if (anchored.position.x !== anchoredStart.x || anchored.position.y !== anchoredStart.y) {
  throw new Error("wind moved a pinned particle");
}

const weightless = createWorld(SEED, 960, 540);
weightless.settings.windX = 0;
weightless.settings.windY = 0;
weightless.settings.kinds = { cloth: { gravityY: 0 }, softBody: { gravityY: 0 }, rope: { gravityY: 0 } };
const zeroPositions = weightless.particles.map((particle) => ({ ...particle.position }));
stepWorld(weightless);
for (let index = 0; index < weightless.particles.length; index += 1) {
  const position = weightless.particles[index].position;
  if (position.x !== zeroPositions[index].x || position.y !== zeroPositions[index].y) {
    throw new Error(`gravity override did not hold particle ${index} at its tick-zero position`);
  }
}
if (weightless.settings.gravityY !== 900) throw new Error("gravity override changed the world gravity value");

const damped = createWorld(SEED, 960, 540);
damped.settings.windX = 0;
damped.settings.windY = 0;
damped.settings.kinds = { cloth: { gravityY: 0, damping: 0.5 } };
damped.constraints = [];
const moved = damped.particles.find((particle) => particle.kind === "cloth" && !particle.pinned);
moved.previous.x = moved.position.x - 1;
moved.previous.y = moved.position.y;
const startX = moved.position.x;
const startY = moved.position.y;
stepWorld(damped);
if (Math.abs(moved.position.x - startX - 0.75) > 1e-9) {
  throw new Error(`damping override moved the particle by ${moved.position.x - startX} instead of 0.75`);
}
if (Math.abs(moved.position.y - startY) > 1e-9) {
  throw new Error("damping override moved the particle on y under zero gravity");
}
if (damped.settings.damping !== 0.99) throw new Error("damping override changed the world damping value");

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
const pinning = createWorld(SEED, 960, 540);
for (const kind of ["cloth", "softBody", "rope"]) {
  const held = pinning.particles.find((particle) => particle.kind === kind && !particle.pinned);
  const heldPosition = { ...held.position };
  const pinEvent = recordEvent(pinning, { type: "pin", targetId: held.id });
  if (!held.pinned) throw new Error(`${kind} pin event did not pin the particle`);
  if (pinEvent.tick !== pinning.tick || pinning.recordedEvents.at(-1) !== pinEvent) {
    throw new Error(`${kind} pin event was not recorded at its tick`);
  }
  stepWorld(pinning);
  if (held.position.x !== heldPosition.x || held.position.y !== heldPosition.y) {
    throw new Error(`${kind} pinned particle moved from its pinned position`);
  }
  applyEvent(pinning, { tick: pinning.tick, type: "unpin", targetId: held.id });
  if (held.pinned) throw new Error(`${kind} unpin event did not unpin the particle`);
}
if (pinning.recordedEvents.length !== 3) {
  throw new Error(`pin events recorded ${pinning.recordedEvents.length} times instead of 3`);
}
let unknownThrew = false;
try {
  applyEvent(pinning, { tick: 0, type: "unknown" });
} catch (error) {
  unknownThrew = error.message.startsWith("unknown event type");
}
if (!unknownThrew) throw new Error("an unknown event type did not throw");
console.log("ok");
