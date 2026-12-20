// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, cloth constraints, per-kind overrides and wind.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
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
console.log("ok");
