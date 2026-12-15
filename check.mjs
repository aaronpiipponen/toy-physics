// Headless deterministic check for the opening world state.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, FIXED_DT, SEED } from "./js/world.js";
import { MAX_CATCHUP_TICKS, advanceClock, recordStepMs } from "./js/clock.js";
import "./js/cloth.js";
import "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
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
// The clock batching, catch-up cap and rolling mean blocks below, and the
// accessible-name block after them, are independent and merge-ready. Each
// block reads only the imports, the snapshot helper above, and the worlds,
// clocks and values it creates for itself.
const batchedA = createWorld(SEED, 960, 540);
const batchedB = createWorld(SEED, 960, 540);
const clockA = { accumulator: 0 };
const clockB = { accumulator: 0 };
for (let frame = 0; frame < 120; frame += 1) {
  advanceClock(clockA, FIXED_DT, () => stepWorld(batchedA));
}
for (let frame = 0; frame < 60; frame += 1) {
  advanceClock(clockB, 2 * FIXED_DT, () => stepWorld(batchedB));
}
if (batchedA.tick !== 120 || batchedB.tick !== 120) {
  throw new Error(`batched ticks differ: ${batchedA.tick} and ${batchedB.tick}`);
}
const snapA = snapshot(batchedA);
const snapB = snapshot(batchedB);
for (let index = 0; index < snapA.particles.length; index += 1) {
  if (JSON.stringify(snapA.particles[index]) !== JSON.stringify(snapB.particles[index])) {
    throw new Error(`particle ${index} differs between batchings at tick ${batchedA.tick}`);
  }
}
for (let index = 0; index < snapA.bodies.length; index += 1) {
  if (JSON.stringify(snapA.bodies[index]) !== JSON.stringify(snapB.bodies[index])) {
    throw new Error(`body ${index} differs between batchings at tick ${batchedA.tick}`);
  }
}

const capClock = { accumulator: 0 };
let capTicks = 0;
const capRan = advanceClock(capClock, 0.25, () => {
  capTicks += 1;
});
if (capRan !== MAX_CATCHUP_TICKS || capTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`catch-up cap ran ${capTicks} ticks, expected ${MAX_CATCHUP_TICKS}`);
}
if (!(capClock.accumulator < FIXED_DT)) {
  throw new Error("catch-up cap kept leftover time at or above one tick");
}

const stats = { stepMs: 0, samples: [] };
for (let sample = 0; sample < 60; sample += 1) recordStepMs(stats, 1);
if (stats.stepMs !== 1 || stats.samples.length !== 60) {
  throw new Error("rolling mean differs after 60 samples of 1 ms");
}
recordStepMs(stats, 61);
if (stats.samples.length !== 60 || Math.abs(stats.stepMs - 2) > 1e-9) {
  throw new Error(`rolling mean after dropping a sample is ${stats.stepMs}, expected 2`);
}
const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
let controlCount = 0;
for (const match of html.matchAll(/<(button|select|input)\b([^>]*)>/g)) {
  controlCount += 1;
  const [, tag, attributes] = match;
  const label = attributes.match(/aria-label\s*=\s*"([^"]*)"/)?.[1]?.trim() ?? "";
  if (label) continue;
  if (tag === "button") {
    const textStart = match.index + match[0].length;
    const textEnd = html.indexOf("</button>", textStart);
    const text = textEnd === -1 ? "" : html.slice(textStart, textEnd).trim();
    if (text) continue;
  }
  throw new Error(`control ${tag} has no accessible name`);
}
if (controlCount === 0) {
  throw new Error("accessible name check found no control");
}
console.log("ok");
