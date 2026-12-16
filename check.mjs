// Headless deterministic check for the opening world state.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT } from "./js/world.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";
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
// The same tick count reached through different elapsed batches gives identical positions.
const batchedSingle = createWorld(SEED, 960, 540);
const batchedWide = createWorld(SEED, 960, 540);
const clockSingle = { accumulator: 0 };
const clockWide = { accumulator: 0 };
for (let frame = 0; frame < 120; frame += 1) {
  advanceClock(clockSingle, FIXED_DT, () => stepWorld(batchedSingle));
}
for (let frame = 0; frame < 30; frame += 1) {
  advanceClock(clockWide, 4 * FIXED_DT, () => stepWorld(batchedWide));
}
if (batchedSingle.tick !== 120 || batchedWide.tick !== 120) {
  throw new Error(`batched clocks ran ${batchedSingle.tick} and ${batchedWide.tick} ticks`);
}
const singleSnapshot = snapshot(batchedSingle);
const wideSnapshot = snapshot(batchedWide);
for (let index = 0; index < singleSnapshot.particles.length; index += 1) {
  if (JSON.stringify(singleSnapshot.particles[index]) !== JSON.stringify(wideSnapshot.particles[index])) {
    throw new Error(`batched particle ${index} differs`);
  }
}
for (let index = 0; index < singleSnapshot.bodies.length; index += 1) {
  if (JSON.stringify(singleSnapshot.bodies[index]) !== JSON.stringify(wideSnapshot.bodies[index])) {
    throw new Error(`batched body ${index} differs`);
  }
}

// One long elapsed span runs exactly the catch-up cap and drops the leftover.
const cappedClock = { accumulator: 0 };
const cappedTicks = advanceClock(cappedClock, 0.25, () => {});
if (cappedTicks !== MAX_CATCHUP_TICKS) {
  throw new Error(`elapsed 0.25 seconds ran ${cappedTicks} ticks past the cap`);
}
if (cappedClock.accumulator !== 0) {
  throw new Error("the capped clock carries leftover time");
}

// The rolling mean covers the last 60 samples.
const stepStats = { stepMs: 0, samples: [] };
for (let sample = 0; sample < 60; sample += 1) recordStepMs(stepStats, 10);
if (stepStats.stepMs !== 10 || stepStats.samples.length !== 60) {
  throw new Error(`rolling mean over 60 samples reported ${stepStats.stepMs}`);
}
recordStepMs(stepStats, 70);
if (stepStats.samples.length !== 60 || Math.abs(stepStats.stepMs - 11) > 1e-9) {
  throw new Error(`rolling mean past 60 samples reported ${stepStats.stepMs}`);
}

// Every button, select and input in index.html has text or an aria-label.
const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
for (const match of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
  const openingTag = match[0].slice(0, match[0].indexOf(">") + 1);
  const text = match[1].replace(/<[^>]*>/g, "").trim();
  const labelMatch = openingTag.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!text && !label) {
    throw new Error(`button has no accessible name: ${openingTag}`);
  }
}
for (const match of html.matchAll(/<select\b[^>]*>/gi)) {
  const labelMatch = match[0].match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!label) {
    throw new Error(`select has no accessible name: ${match[0]}`);
  }
}
for (const match of html.matchAll(/<input\b[^>]*>/gi)) {
  const labelMatch = match[0].match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const label = labelMatch ? (labelMatch[1] ?? labelMatch[2] ?? "").trim() : "";
  if (!label) {
    throw new Error(`input has no accessible name: ${match[0]}`);
  }
}

// Every panel group section in index.html has an aria-label, a data-group and a visible label.
for (const match of html.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/gi)) {
  const openingTag = match[0].slice(0, match[0].indexOf(">") + 1);
  if (!/\bclass\s*=\s*(?:"[^"]*\bpanel-group\b[^"]*"|'[^']*\bpanel-group\b[^']*')/i.test(openingTag)) continue;
  const ariaLabelMatch = openingTag.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const ariaLabel = ariaLabelMatch ? (ariaLabelMatch[1] ?? ariaLabelMatch[2] ?? "").trim() : "";
  if (!ariaLabel) {
    throw new Error(`panel group has no aria-label: ${openingTag}`);
  }
  const dataGroupMatch = openingTag.match(/\bdata-group\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const dataGroup = dataGroupMatch ? (dataGroupMatch[1] ?? dataGroupMatch[2] ?? "").trim() : "";
  if (!dataGroup) {
    throw new Error(`panel group has no data-group: ${openingTag}`);
  }
  const labelMatch = match[1].match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const labelText = labelMatch ? labelMatch[1].replace(/<[^>]*>/g, "").trim() : "";
  if (!labelText) {
    throw new Error(`panel group has no visible label: ${openingTag}`);
  }
}

// Every counter id exists in index.html and is read in js/app.js.
const counterIds = ["counter-tick", "counter-step", "counter-fps", "counter-bodies", "counter-particles", "counter-constraints"];
const appSource = readFileSync(new URL("./js/app.js", import.meta.url), "utf8");
for (const id of counterIds) {
  if (!html.includes(`id="${id}"`)) {
    throw new Error(`index.html lacks counter id ${id}`);
  }
  if (!appSource.includes(`getElementById("${id}")`)) {
    throw new Error(`js/app.js lacks getElementById("${id}")`);
  }
}

console.log("ok");
