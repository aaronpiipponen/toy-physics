// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, the fixed-tick clock, step timing and accessible control names.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, FIXED_DT, SEED } from "./js/world.js";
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

const single = createWorld(SEED, 960, 540);
const batched = createWorld(SEED, 960, 540);
const singleClock = { accumulator: 0 };
const batchedClock = { accumulator: 0 };
for (let frame = 0; frame < 600; frame += 1) {
  advanceClock(singleClock, FIXED_DT, () => stepWorld(single));
}
for (let frame = 0; frame < 300; frame += 1) {
  advanceClock(batchedClock, 2 * FIXED_DT, () => stepWorld(batched));
}
if (single.tick !== 600 || batched.tick !== 600) {
  throw new Error(`tick count differs across frame batches: ${single.tick} and ${batched.tick}`);
}
const singleSnapshot = snapshot(single);
const batchedSnapshot = snapshot(batched);
if (JSON.stringify(singleSnapshot) !== JSON.stringify(batchedSnapshot)) {
  throw new Error("positions differ across frame batches at the same tick");
}

const cappedClock = { accumulator: 0 };
let cappedTicks = 0;
const cappedRan = advanceClock(cappedClock, 0.25, () => {
  cappedTicks += 1;
});
if (cappedRan !== MAX_CATCHUP_TICKS || cappedTicks !== MAX_CATCHUP_TICKS) {
  throw new Error("a 0.25 second frame did not run exactly MAX_CATCHUP_TICKS ticks");
}
if (cappedClock.accumulator !== 0) throw new Error("the leftover accumulator was not dropped at the cap");

const oneSample = { stepMs: 0, samples: [] };
recordStepMs(oneSample, 3);
if (oneSample.stepMs !== 3) throw new Error("the first step sample did not set the mean");
const stepStats = { stepMs: 0, samples: [] };
for (let value = 1; value <= 100; value += 1) recordStepMs(stepStats, value);
if (stepStats.samples.length !== 60) throw new Error("step samples past 60 were not dropped");
if (Math.abs(stepStats.stepMs - 70.5) > 1e-9) throw new Error("the rolling step mean is wrong");

function readAttributes(source) {
  const attributes = new Map();
  for (const match of source.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attributes.set(match[1], match[2] ?? match[3]);
  }
  return attributes;
}

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const controls = [
  ...[...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map((match) => ({
    tag: "button",
    attributes: readAttributes(match[1]),
    text: match[2].replace(/<[^>]*>/g, "").trim(),
  })),
  ...[...html.matchAll(/<select\b([^>]*)>[\s\S]*?<\/select>/g)].map((match) => ({
    tag: "select",
    attributes: readAttributes(match[1]),
    text: "",
  })),
  ...[...html.matchAll(/<input\b([^>]*)>/g)].map((match) => ({
    tag: "input",
    attributes: readAttributes(match[1]),
    text: "",
  })),
];
if (controls.length === 0) throw new Error("no button, select or input controls found in index.html");
for (const control of controls) {
  const label = control.attributes.get("aria-label");
  if ((label === undefined || label.trim() === "") && control.text === "") {
    const id = control.attributes.get("id");
    throw new Error(`${control.tag}${id ? `#${id}` : ""} has no visible text or aria-label`);
  }
}
console.log("ok");
