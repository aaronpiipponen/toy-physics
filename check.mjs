// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, the fixed-tick clock and the accessible names in the page markup.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT } from "./js/world.js";
import { MAX_CATCHUP_TICKS, advanceClock, recordStepMs } from "./js/clock.js";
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
const runSingle = () => stepWorld(single);
const runBatched = () => stepWorld(batched);
for (let frame = 0; frame < 120; frame += 1) {
  if (advanceClock(singleClock, FIXED_DT, runSingle) !== 1) throw new Error("single-tick frame did not run one tick");
}
for (let frame = 0; frame < 60; frame += 1) {
  if (advanceClock(batchedClock, 2 * FIXED_DT, runBatched) !== 2) throw new Error("two-tick frame did not run two ticks");
}
if (single.tick !== 120 || batched.tick !== 120) throw new Error("clock tick counts differ from elapsed time");
const singleSnap = snapshot(single);
const batchedSnap = snapshot(batched);
for (let index = 0; index < singleSnap.particles.length; index += 1) {
  if (JSON.stringify(singleSnap.particles[index]) !== JSON.stringify(batchedSnap.particles[index])) {
    throw new Error(`particle ${index} differs between clock batching orders`);
  }
}
for (let index = 0; index < singleSnap.bodies.length; index += 1) {
  if (JSON.stringify(singleSnap.bodies[index]) !== JSON.stringify(batchedSnap.bodies[index])) {
    throw new Error(`body ${index} differs between clock batching orders`);
  }
}

const cappedClock = { accumulator: 0 };
let cappedTicks = 0;
const cappedCount = advanceClock(cappedClock, 0.25, () => {
  cappedTicks += 1;
});
if (cappedCount !== MAX_CATCHUP_TICKS || cappedTicks !== MAX_CATCHUP_TICKS) {
  throw new Error("advanceClock did not cap catch-up ticks at MAX_CATCHUP_TICKS");
}
if (cappedClock.accumulator !== 0) throw new Error("advanceClock did not drop the capped remainder");

const stats = { stepMs: 0, samples: [] };
recordStepMs(stats, 1);
recordStepMs(stats, 2);
recordStepMs(stats, 3);
if (Math.abs(stats.stepMs - 2) > 1e-9) throw new Error("recordStepMs rolling mean is wrong");
for (let value = 4; value <= 70; value += 1) recordStepMs(stats, value);
if (stats.samples.length !== 60) throw new Error("recordStepMs kept more than 60 samples");
if (Math.abs(stats.stepMs - 40.5) > 1e-9) throw new Error("recordStepMs did not drop samples past 60");

const page = readFileSync(new URL("./index.html", import.meta.url), "utf8");
for (const match of page.matchAll(/<(button|select|input)\b([^>]*)>/gi)) {
  const tag = match[1].toLowerCase();
  const labelMatch = match[2].match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2]).trim() : "";
  let text = "";
  if (tag !== "input") {
    const rest = page.slice(match.index + match[0].length);
    const close = rest.search(new RegExp(`</${tag}\\s*>`, "i"));
    if (close !== -1) text = rest.slice(0, close).replace(/<[^>]*>/g, "").trim();
  }
  if (!label && !text) throw new Error(`control <${tag}> has neither text nor an aria-label`);
}

console.log("ok");
