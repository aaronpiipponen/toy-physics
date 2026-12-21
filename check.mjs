// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, the fixed-tick clock and the accessible names of page controls.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, resizeWorld } from "./js/world.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

function assertInside(world) {
  for (const particle of world.particles) {
    const { x, y } = particle.position;
    if (x < 0 || x > world.width || y < 0 || y > world.height) {
      throw new Error(`particle ${particle.id} is outside the world`);
    }
  }
  for (const body of world.bodies) {
    const { x, y } = body.position;
    if (
      x - body.radius < 0 ||
      x + body.radius > world.width ||
      y - body.radius < 0 ||
      y + body.radius > world.height
    ) {
      throw new Error(`body ${body.id} is outside the world`);
    }
  }
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (world) => [...world.particles, ...world.bodies].map((item) => item.id);
if (new Set(ids(first)).size !== ids(first).length) throw new Error("particle and body ids are not unique");
if (JSON.stringify(ids(first)) !== JSON.stringify(ids(second))) throw new Error("ids differ between two builds");
assertInside(first);
assertInside(createWorld(SEED, 265, 844));
const resized = createWorld(SEED, 729, 516);
resizeWorld(resized, 265, 820);
assertInside(resized);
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

const batched = createWorld(SEED, 960, 540);
const spread = createWorld(SEED, 960, 540);
const batchedClock = { accumulator: 0 };
const spreadClock = { accumulator: 0 };
let batchedTicks = 0;
let spreadTicks = 0;
for (let frame = 0; frame < 14; frame += 1) {
  batchedTicks += advanceClock(batchedClock, 0.02, () => stepWorld(batched));
}
for (let frame = 0; frame < 7; frame += 1) {
  spreadTicks += advanceClock(spreadClock, 0.04, () => stepWorld(spread));
}
if (batchedTicks === 0 || batchedTicks !== spreadTicks) {
  throw new Error(`elapsed batches ran ${batchedTicks} and ${spreadTicks} ticks`);
}
const batchedState = snapshot(batched);
const spreadState = snapshot(spread);
for (let index = 0; index < batchedState.particles.length; index += 1) {
  if (JSON.stringify(batchedState.particles[index]) !== JSON.stringify(spreadState.particles[index])) {
    throw new Error(`particle ${index} differs between elapsed batches at tick ${batched.tick}`);
  }
}
for (let index = 0; index < batchedState.bodies.length; index += 1) {
  if (JSON.stringify(batchedState.bodies[index]) !== JSON.stringify(spreadState.bodies[index])) {
    throw new Error(`body ${index} differs between elapsed batches at tick ${batched.tick}`);
  }
}

const capClock = { accumulator: 0 };
const capTicks = advanceClock(capClock, 0.25, () => {});
if (capTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`a 0.25 second frame ran ${capTicks} ticks instead of ${MAX_CATCHUP_TICKS}`);
}
if (capClock.accumulator !== 0) throw new Error("the catch-up cap kept leftover accumulator time");

const stepStats = { stepMs: 0, samples: [] };
for (let sample = 1; sample <= 60; sample += 1) recordStepMs(stepStats, sample);
if (Math.abs(stepStats.stepMs - 30.5) > 1e-9 || stepStats.samples.length !== 60) {
  throw new Error("the step-time mean does not cover 60 samples");
}
recordStepMs(stepStats, 120);
if (Math.abs(stepStats.stepMs - 1949 / 60) > 1e-9 || stepStats.samples.length !== 60) {
  throw new Error("the step-time mean did not drop the oldest sample");
}

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const ariaLabel = (attributes) => {
  const match = /\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attributes);
  return match ? (match[1] ?? match[2]).trim() : "";
};
let controlCount = 0;
for (const match of html.matchAll(/<(button|select)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<input\b([^>]*)>/gi)) {
  controlCount += 1;
  const tag = match[1] ? match[1].toLowerCase() : "input";
  const attributes = match[1] ? match[2] : match[4];
  const label = ariaLabel(attributes);
  const text = match[1] ? match[3].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() : "";
  if (!label && !text) {
    throw new Error(`control <${tag}>${attributes.trim() ? ` ${attributes.trim()}` : ""} has neither text nor aria-label`);
  }
}
if (controlCount === 0) throw new Error("index.html contains no button, select or input control");
console.log("ok");
