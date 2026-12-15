// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { distance } from "./js/vec2.js";
import { makeRope, makeSoftBody, pinParticle, unpinParticle } from "./js/cloth.js";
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
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
const tickZero = first.particles.map((particle) => ({ ...particle.position }));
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
for (let index = 0; index < first.particles.length; index += 1) {
  const particle = first.particles[index];
  if (!particle.pinned) continue;
  if (particle.position.x !== tickZero[index].x || particle.position.y !== tickZero[index].y) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const length = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} differs from rest length ${constraint.rest} by more than 2 pixels`);
  }
}
if (first.constraints.length !== 225) {
  throw new Error(`opening scene holds ${first.constraints.length} constraints after 600 ticks, expected 225`);
}
const softCount = first.particles.filter((particle) => particle.kind === "soft").length;
if (softCount !== 8) throw new Error(`opening state holds ${softCount} soft particles, expected 8`);
const ropeCount = first.particles.filter((particle) => particle.kind === "rope").length;
if (ropeCount !== 10) throw new Error(`opening state holds ${ropeCount} rope particles, expected 10`);
const windWorld = createWorld(SEED, 960, 540);
const windTickZero = windWorld.particles.map((particle) => ({ ...particle.position }));
windWorld.settings.gravityY = 0;
windWorld.settings.kinds = {};
stepWorld(windWorld);
for (let index = 0; index < windWorld.particles.length; index += 1) {
  const particle = windWorld.particles[index];
  if (particle.pinned) continue;
  if (!(particle.position.x > windTickZero[index].x)) {
    throw new Error(`unpinned particle ${index} did not move in the wind direction`);
  }
}
{ // Sustained sway in the breeze moves the cloth corner, rope end and soft loop after settling, and bends the rope.
  const swayWorld = createWorld(SEED, 960, 540);
  const clothParticles = swayWorld.particles.filter((particle) => particle.kind === "cloth");
  const ropeParticlesInSway = swayWorld.particles.filter((particle) => particle.kind === "rope");
  const softParticlesInSway = swayWorld.particles.filter((particle) => particle.kind === "soft");
  const clothCorner = clothParticles[59];
  const ropeStart = ropeParticlesInSway[0];
  const ropeEnd = ropeParticlesInSway[9];
  const softPin = softParticlesInSway[0];
  const softBottom = softParticlesInSway[4];
  for (let tick = 0; tick < 2400; tick += 1) stepWorld(swayWorld);
  let clothMinX = Infinity;
  let clothMaxX = -Infinity;
  let ropeMinX = Infinity;
  let ropeMaxX = -Infinity;
  let softMinX = Infinity;
  let softMaxX = -Infinity;
  let maxRopeBend = 0;
  let maxLoopBow = 0;
  const softSides = [softParticlesInSway[1], softParticlesInSway[2], softParticlesInSway[3], softParticlesInSway[5], softParticlesInSway[6], softParticlesInSway[7]];
  for (let tick = 0; tick < 2400; tick += 1) {
    stepWorld(swayWorld);
    clothMinX = Math.min(clothMinX, clothCorner.position.x);
    clothMaxX = Math.max(clothMaxX, clothCorner.position.x);
    ropeMinX = Math.min(ropeMinX, ropeEnd.position.x);
    ropeMaxX = Math.max(ropeMaxX, ropeEnd.position.x);
    softMinX = Math.min(softMinX, softBottom.position.x);
    softMaxX = Math.max(softMaxX, softBottom.position.x);
    const loopDx = softBottom.position.x - softPin.position.x;
    const loopDy = softBottom.position.y - softPin.position.y;
    const loopLength = Math.sqrt(loopDx * loopDx + loopDy * loopDy);
    if (loopLength > 0) {
      for (const particle of softSides) {
        const bow = Math.abs(
          (particle.position.x - softPin.position.x) * loopDy -
            (particle.position.y - softPin.position.y) * loopDx,
        ) / loopLength;
        maxLoopBow = Math.max(maxLoopBow, bow);
      }
    }
    const ropeDx = ropeEnd.position.x - ropeStart.position.x;
    const ropeDy = ropeEnd.position.y - ropeStart.position.y;
    const ropeLength = Math.sqrt(ropeDx * ropeDx + ropeDy * ropeDy);
    if (ropeLength > 0) {
      for (const particle of ropeParticlesInSway) {
        const bend = Math.abs(
          (particle.position.x - ropeStart.position.x) * ropeDy -
            (particle.position.y - ropeStart.position.y) * ropeDx,
        ) / ropeLength;
        maxRopeBend = Math.max(maxRopeBend, bend);
      }
    }
  }
  const clothRange = clothMaxX - clothMinX;
  const ropeRange = ropeMaxX - ropeMinX;
  const softRange = softMaxX - softMinX;
  if (
    !(clothRange >= 30) ||
    !(ropeRange >= 50) ||
    !(softRange >= 15) ||
    !(maxRopeBend >= 6) ||
    !(maxLoopBow >= 2)
  ) {
    throw new Error(
      `settled sway ranges too small at ticks 2400 to 4800: cloth corner ${clothRange.toFixed(2)} px, ` +
        `rope end ${ropeRange.toFixed(2)} px, soft bottom ${softRange.toFixed(2)} px, ` +
        `rope bend ${maxRopeBend.toFixed(2)} px, loop bow ${maxLoopBow.toFixed(2)} px`,
    );
  }
}
const makerWorld = createWorld(SEED, 960, 540);
const ropeParticles = makeRope(makerWorld, { x: 100, y: 100 }, 4, 20, false, true);
if (ropeParticles.length !== 4 || ropeParticles[0].pinned || !ropeParticles[3].pinned) {
  throw new Error("rope maker pinning does not match pinStart and pinEnd");
}
const softParticles = makeSoftBody(makerWorld, { x: 300, y: 300 }, 28, 8);
const softSet = new Set(softParticles);
const softConstraintCount = makerWorld.constraints.filter(
  (constraint) => softSet.has(constraint.a) && softSet.has(constraint.b),
).length;
if (
  softParticles.length !== 8 ||
  !softParticles[0].pinned ||
  softParticles.slice(1).some((particle) => particle.pinned) ||
  softConstraintCount !== 8
) {
  throw new Error("soft body maker does not build a pinned top loop with 8 ring constraints");
}
{ // Tearing removes stretched constraints and leaves both particles in the world.
  const tearWorld = createWorld(SEED, 960, 540);
  const tearRope = makeRope(tearWorld, { x: 100, y: 100 }, 4, 20, true, false);
  tearRope[1].position.x += 100;
  stepWorld(tearWorld);
  const tearSet = new Set(tearRope);
  const survivors = tearWorld.constraints.filter(
    (constraint) => tearSet.has(constraint.a) && tearSet.has(constraint.b),
  );
  if (
    survivors.length !== 1 ||
    survivors[0].a !== tearRope[2] ||
    survivors[0].b !== tearRope[3] ||
    tearRope.some((particle) => !tearWorld.particles.includes(particle))
  ) {
    throw new Error("tearing does not remove the stretched rope constraints and keep the vertex particles");
  }
}
{ // Runtime pinning holds a particle in place and unpinning releases it to gravity.
  const pinWorld = createWorld(SEED, 960, 540);
  const pinRope = makeRope(pinWorld, { x: 100, y: 100 }, 4, 20, false, false);
  const pinnedParticle = pinRope[2];
  const recorded = { ...pinnedParticle.position };
  pinParticle(pinWorld, pinnedParticle);
  if (!pinnedParticle.pinned) throw new Error("pinParticle does not set the pinned flag");
  for (let tick = 0; tick < 5; tick += 1) stepWorld(pinWorld);
  if (pinnedParticle.position.x !== recorded.x || pinnedParticle.position.y !== recorded.y) {
    throw new Error("runtime pinned particle moved from its recorded position");
  }
  unpinParticle(pinWorld, pinnedParticle);
  if (pinnedParticle.pinned) throw new Error("unpinParticle does not clear the pinned flag");
  stepWorld(pinWorld);
  if (!(pinnedParticle.position.y > recorded.y)) {
    throw new Error("unpinned particle did not fall under gravity");
  }
}
const overridden = createWorld(SEED, 960, 540);
const overriddenTickZero = overridden.particles.map((particle) => ({ ...particle.position }));
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.wind = { x: 0, y: 0 };
stepWorld(overridden);
if (overridden.settings.gravityY !== 900) throw new Error("world gravityY changed by the cloth override");
for (let index = 0; index < overridden.particles.length; index += 1) {
  const particle = overridden.particles[index];
  if (particle.kind !== "cloth") continue;
  if (particle.position.x !== overriddenTickZero[index].x || particle.position.y !== overriddenTickZero[index].y) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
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
console.log("ok");
