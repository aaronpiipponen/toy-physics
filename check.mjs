// Headless deterministic check for the world state, ids, outlines, grab pull, events, seeded
// presets, scenario serialization, replay, fixed tick clock and control names in index.html.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, FIXED_DT, serializeWorld, deserializeWorld } from "./js/world.js";
import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { PRESETS, serializeScenario, deserializeScenario, replayScenario } from "./js/scenarios.js";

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

const presetNames = PRESETS.map((preset) => preset.name);
if (PRESETS.length !== 6 || new Set(presetNames).size !== PRESETS.length) {
  throw new Error("presets are not six uniquely named entries");
}
if (PRESETS[0].name !== "Opening") throw new Error("the opening preset is not first");
if (!presetNames.includes("Stress")) throw new Error("the Stress preset is missing");

function buildPreset(preset, width, height) {
  const world = createWorld(SEED, width, height);
  preset.build(world);
  return world;
}

for (const preset of PRESETS) {
  const left = buildPreset(preset, 960, 540);
  const right = buildPreset(preset, 960, 540);
  if (left.particles.length + left.bodies.length === 0) {
    throw new Error(`preset ${preset.name} built an empty scene`);
  }
  if (JSON.stringify(snapshot(left)) !== JSON.stringify(snapshot(right))) {
    throw new Error(`preset ${preset.name} positions differ between two builds`);
  }
}

const stress = buildPreset(PRESETS.find((preset) => preset.name === "Stress"), 960, 540);
if (stress.bodies.length !== 2000) throw new Error(`Stress built ${stress.bodies.length} bodies`);
{
  const stressStart = snapshot(stress);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(stress);
  let maxBodyDisplacement = 0;
  for (let index = 0; index < stress.bodies.length; index += 1) {
    const body = stress.bodies[index];
    const start = stressStart.bodies[index];
    maxBodyDisplacement = Math.max(
      maxBodyDisplacement,
      Math.hypot(body.position.x - start.x, body.position.y - start.y),
    );
    if (
      body.position.x < 0 ||
      body.position.x > 960 ||
      body.position.y < 0 ||
      body.position.y > 540
    ) {
      throw new Error("a Stress body left the world bounds");
    }
  }
  if (maxBodyDisplacement < 20) {
    throw new Error(`Stress bodies moved ${maxBodyDisplacement} px in 600 ticks`);
  }
}

const resetPreset = PRESETS.find((preset) => preset.name === "Cloth drape");
const built = buildPreset(resetPreset, 960, 540);
const tickZero = snapshot(built);
for (let tick = 0; tick < 600; tick += 1) stepWorld(built);
{
  let maxParticleDisplacement = 0;
  for (let index = 0; index < built.particles.length; index += 1) {
    const position = built.particles[index].position;
    const start = tickZero.particles[index];
    maxParticleDisplacement = Math.max(
      maxParticleDisplacement,
      Math.hypot(position.x - start.x, position.y - start.y),
    );
  }
  if (maxParticleDisplacement < 20) {
    throw new Error(`Cloth drape moved ${maxParticleDisplacement} px in 600 ticks`);
  }
}
{
  const ropePreset = PRESETS.find((preset) => preset.name === "Rope drop");
  const rope = buildPreset(ropePreset, 960, 540);
  if (rope.particles.length !== 18) {
    throw new Error(`Rope drop built ${rope.particles.length} particles`);
  }
  const ropeStart = snapshot(rope);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(rope);
  let maxRopeDisplacement = 0;
  for (let index = 0; index < rope.particles.length; index += 1) {
    const position = rope.particles[index].position;
    const start = ropeStart.particles[index];
    maxRopeDisplacement = Math.max(
      maxRopeDisplacement,
      Math.hypot(position.x - start.x, position.y - start.y),
    );
  }
  if (maxRopeDisplacement < 20) {
    throw new Error(`Rope drop moved ${maxRopeDisplacement} px in 600 ticks`);
  }
}
{
  const stackPreset = PRESETS.find((preset) => preset.name === "Stack corner");
  const stack = buildPreset(stackPreset, 960, 540);
  if (stack.bodies.length !== 8) {
    throw new Error(`Stack corner built ${stack.bodies.length} bodies`);
  }
  const stackStart = snapshot(stack);
  for (let tick = 0; tick < 600; tick += 1) stepWorld(stack);
  if (JSON.stringify(snapshot(stack)) !== JSON.stringify(stackStart)) {
    throw new Error("Stack corner bodies moved during 600 ticks");
  }
  for (const stackBody of stack.bodies) {
    if (
      stackBody.position.x < 0 ||
      stackBody.position.x > 960 ||
      stackBody.position.y < 0 ||
      stackBody.position.y > 540
    ) {
      throw new Error("a Stack corner body left the world bounds");
    }
  }
}
const rebuilt = buildPreset(resetPreset, 960, 540);
if (rebuilt.tick !== 0) throw new Error("a rebuilt preset did not start at tick zero");
if (JSON.stringify(tickZero) !== JSON.stringify(snapshot(rebuilt))) {
  throw new Error("a rebuild after 600 ticks differs from the preset tick zero positions");
}

const savedPreset = PRESETS.find((preset) => preset.name === "Opening");
const savedWorld = buildPreset(savedPreset, 960, 540);
for (let tick = 0; tick < 5; tick += 1) stepWorld(savedWorld);
savedWorld.settings.gravityY = 500;
savedWorld.settings.extraSetting = "kept";
savedWorld.particles[0].extraParticle = "kept";
savedWorld.constraints[0].extraConstraint = "kept";
savedWorld.bodies[0].extraBody = "kept";
const transientTarget = savedWorld.particles[0];
savedWorld.grab = { target: transientTarget, point: { x: 10, y: 10 } };
recordEvent(savedWorld, { type: "pin", targetId: savedWorld.particles[0].id });
if (savedWorld.recordedEvents.length === 0) throw new Error("no event was recorded for the save check");
const savedRecord = serializeWorld(savedWorld);
if (savedRecord.version !== 1) throw new Error("serialized scenario version is not 1");
for (const key of ["grab", "recordedEvents", "rng", "width", "height", "paused"]) {
  if (key in savedRecord) throw new Error(`serialized world carries ${key}`);
}
const savedParticleIds = new Set(savedWorld.particles.map((particle) => particle.id));
if (savedRecord.constraints.length !== savedWorld.constraints.length || savedRecord.constraints.length === 0) {
  throw new Error("serialized constraints do not match the world constraints");
}
for (let index = 0; index < savedRecord.constraints.length; index += 1) {
  const constraint = savedRecord.constraints[index];
  const source = savedWorld.constraints[index];
  if (!savedParticleIds.has(constraint.a) || !savedParticleIds.has(constraint.b)) {
    throw new Error("serialized constraint endpoints are not particle ids");
  }
  if (constraint.rest !== source.rest) throw new Error("serialized constraint rest length changed");
}
if (savedRecord.settings.gravityY !== 500) throw new Error("serialized settings lost the changed value");
if (
  savedRecord.settings.extraSetting !== "kept" ||
  savedRecord.particles[0].extraParticle !== "kept" ||
  savedRecord.constraints[0].extraConstraint !== "kept" ||
  savedRecord.bodies[0].extraBody !== "kept"
) {
  throw new Error("serialization dropped an extra plain field");
}
const parsedRecord = JSON.parse(JSON.stringify(savedRecord));
if (JSON.stringify(parsedRecord) !== JSON.stringify(savedRecord)) {
  throw new Error("scenario record does not round trip through JSON");
}
if (
  parsedRecord.settings.extraSetting !== "kept" ||
  parsedRecord.particles[0].extraParticle !== "kept" ||
  parsedRecord.constraints[0].extraConstraint !== "kept" ||
  parsedRecord.bodies[0].extraBody !== "kept"
) {
  throw new Error("JSON round trip dropped an extra plain field");
}
const loadedWorld = deserializeWorld(parsedRecord, 960, 540);
if (loadedWorld.grab !== null || loadedWorld.recordedEvents.length !== 0) {
  throw new Error("a loaded world kept transient grab or recorded events");
}
if (
  loadedWorld.seed !== savedWorld.seed ||
  loadedWorld.tick !== savedWorld.tick ||
  loadedWorld.nextId !== savedWorld.nextId ||
  loadedWorld.settings.gravityY !== 500 ||
  loadedWorld.width !== 960 ||
  loadedWorld.height !== 540
) {
  throw new Error("a loaded world lost seed, tick, nextId, settings or dimensions");
}
if (
  loadedWorld.particles.length !== savedWorld.particles.length ||
  loadedWorld.bodies.length !== savedWorld.bodies.length ||
  JSON.stringify(snapshot(loadedWorld)) !== JSON.stringify(snapshot(savedWorld))
) {
  throw new Error("a loaded world differs in entity counts or positions");
}
if (loadedWorld.constraints.length !== savedWorld.constraints.length) {
  throw new Error("a loaded world differs in constraint count");
}
for (let index = 0; index < loadedWorld.constraints.length; index += 1) {
  const constraint = loadedWorld.constraints[index];
  const source = savedWorld.constraints[index];
  if (
    !loadedWorld.particles.includes(constraint.a) ||
    !loadedWorld.particles.includes(constraint.b) ||
    constraint.a.id !== source.a.id ||
    constraint.b.id !== source.b.id ||
    constraint.rest !== source.rest
  ) {
    throw new Error("a loaded constraint does not resolve its endpoint objects or rest length");
  }
}
if (
  loadedWorld.settings.extraSetting !== "kept" ||
  loadedWorld.particles[0].extraParticle !== "kept" ||
  loadedWorld.constraints[0].extraConstraint !== "kept" ||
  loadedWorld.bodies[0].extraBody !== "kept"
) {
  throw new Error("a loaded world dropped an extra plain field");
}
savedWorld.grab = null;
for (let tick = 0; tick < 30; tick += 1) {
  stepWorld(savedWorld);
  stepWorld(loadedWorld);
}
if (JSON.stringify(snapshot(savedWorld)) !== JSON.stringify(snapshot(loadedWorld))) {
  throw new Error("a loaded world diverged from its source after stepping");
}

const badRecordCases = [
  [
    "a version other than 1",
    (bad) => {
      bad.version = 2;
    },
  ],
  [
    "a missing particles array",
    (bad) => {
      delete bad.particles;
    },
  ],
  [
    "a missing settings.gravityY",
    (bad) => {
      delete bad.settings.gravityY;
    },
  ],
  [
    "a non-finite settings.gravityY",
    (bad) => {
      bad.settings.gravityY = null;
    },
  ],
  [
    "a constraint endpoint that names no particle",
    (bad) => {
      bad.constraints[0].a = 999999;
    },
  ],
  [
    "a duplicate particle id",
    (bad) => {
      bad.particles[1].id = bad.particles[0].id;
    },
  ],
  [
    "a duplicate body id",
    (bad) => {
      bad.bodies[1].id = bad.bodies[0].id;
    },
  ],
  [
    "a body id that names an existing particle",
    (bad) => {
      bad.bodies[0].id = bad.particles[0].id;
    },
  ],
];
for (const [label, mutate] of badRecordCases) {
  const bad = JSON.parse(JSON.stringify(savedRecord));
  mutate(bad);
  let threw = false;
  try {
    deserializeWorld(bad, 960, 540);
  } catch (error) {
    threw = error instanceof Error && error.message.length > 0;
  }
  if (!threw) throw new Error(`deserializeWorld did not throw for ${label}`);
}

const scenarioRecord = serializeScenario(savedWorld, true, "Opening");
if (
  scenarioRecord.paused !== true ||
  scenarioRecord.version !== 1 ||
  scenarioRecord.preset !== "Opening"
) {
  throw new Error("serializeScenario did not carry the paused state and preset beside the world record");
}
const loadedScenario = deserializeScenario(JSON.parse(JSON.stringify(scenarioRecord)), 960, 540);
if (
  loadedScenario.paused !== true ||
  loadedScenario.world.tick !== savedWorld.tick ||
  loadedScenario.preset !== "Opening"
) {
  throw new Error("deserializeScenario did not round trip the paused state, preset and world");
}
const missingPaused = JSON.parse(JSON.stringify(scenarioRecord));
delete missingPaused.paused;
let pausedThrew = false;
try {
  deserializeScenario(missingPaused, 960, 540);
} catch (error) {
  pausedThrew = error instanceof Error && error.message.length > 0;
}
if (!pausedThrew) throw new Error("deserializeScenario accepted a record with no paused flag");
let badPausedThrew = false;
try {
  deserializeScenario({ ...JSON.parse(JSON.stringify(scenarioRecord)), paused: "yes" }, 960, 540);
} catch (error) {
  badPausedThrew = error instanceof Error && error.message.length > 0;
}
if (!badPausedThrew) throw new Error("deserializeScenario accepted a non-boolean paused flag");
{
  const unknownPresetRecord = JSON.parse(JSON.stringify(scenarioRecord));
  unknownPresetRecord.preset = "Missing preset";
  let unknownPresetThrew = false;
  try {
    deserializeScenario(unknownPresetRecord, 960, 540);
  } catch (error) {
    unknownPresetThrew = error instanceof Error && error.message.length > 0;
  }
  if (!unknownPresetThrew) throw new Error("deserializeScenario accepted an unknown preset name");
  const missingPresetRecord = JSON.parse(JSON.stringify(scenarioRecord));
  delete missingPresetRecord.preset;
  let missingPresetThrew = false;
  try {
    deserializeScenario(missingPresetRecord, 960, 540);
  } catch (error) {
    missingPresetThrew = error instanceof Error && error.message.length > 0;
  }
  if (!missingPresetThrew) throw new Error("deserializeScenario accepted a record with no preset");
}
const replayLive = buildPreset(PRESETS.find((preset) => preset.name === "Opening"), 960, 540);
const replayLoose = replayLive.particles.find((particle) => !particle.pinned);
recordEvent(replayLive, { type: "pin", targetId: replayLoose.id });
for (let tick = 0; tick < 10; tick += 1) stepWorld(replayLive);
recordEvent(replayLive, { type: "unpin", targetId: replayLoose.id });
for (let tick = 0; tick < 20; tick += 1) stepWorld(replayLive);
const replayRecord = {
  seed: replayLive.seed,
  preset: "Opening",
  events: replayLive.recordedEvents.map((event) => ({ ...event })),
};
const replayed = replayScenario(replayRecord, 960, 540, replayLive.tick);
if (replayed.tick !== replayLive.tick) throw new Error("a replay did not reach the checked tick");
if (JSON.stringify(snapshot(replayed)) !== JSON.stringify(snapshot(replayLive))) {
  throw new Error("a replay differs from the live run at the checked tick");
}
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
