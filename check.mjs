// Headless check for the world state, ids, outlines, grab pull, events, fixed tick clock and
// control names in index.html.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT } from "./js/world.js";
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
console.log("ok");
