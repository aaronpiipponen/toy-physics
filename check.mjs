// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, seeded presets, scenario serialization and deterministic replay.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { PRESETS, serializeScenario, deserializeScenario, replayRecord } from "./js/scenarios.js";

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
const presetNames = ["opening", "cloth drape", "rope drop", "ball rain", "stack corner", "Stress"];
if (JSON.stringify(PRESETS.map((preset) => preset.name)) !== JSON.stringify(presetNames)) {
  throw new Error("preset names are wrong");
}
for (const preset of PRESETS) {
  const one = preset.build(createWorld(SEED, 960, 540));
  const two = preset.build(createWorld(SEED, 960, 540));
  if (one.particles.length !== two.particles.length || one.bodies.length !== two.bodies.length) {
    throw new Error(`preset ${preset.name} counts differ between two builds`);
  }
  if (JSON.stringify(snapshot(one)) !== JSON.stringify(snapshot(two))) {
    throw new Error(`preset ${preset.name} positions differ between two builds`);
  }
  if (JSON.stringify(ids(one)) !== JSON.stringify(ids(two))) {
    throw new Error(`preset ${preset.name} ids differ between two builds`);
  }
}
const stress = PRESETS.find((preset) => preset.name === "Stress").build(createWorld(SEED, 960, 540));
if (stress.bodies.length !== 2000 || stress.particles.length !== 0 || stress.constraints.length !== 0) {
  throw new Error("Stress preset counts are wrong");
}
const drape = PRESETS.find((preset) => preset.name === "cloth drape");
const drapedWorld = drape.build(createWorld(SEED, 960, 540));
const drapedZero = JSON.stringify(snapshot(drapedWorld));
for (let tick = 0; tick < 600; tick += 1) stepWorld(drapedWorld);
const rebuilt = drape.build(createWorld(SEED, 960, 540));
if (JSON.stringify(snapshot(rebuilt)) !== drapedZero) {
  throw new Error("reset did not reproduce cloth drape tick zero positions");
}
if (rebuilt.tick !== 0) throw new Error("rebuilt preset tick is not zero");
const savedWorld = PRESETS.find((preset) => preset.name === "opening").build(createWorld(SEED, 960, 540));
for (let tick = 0; tick < 120; tick += 1) stepWorld(savedWorld);
const savedLoose = savedWorld.particles.find((particle) => !particle.pinned);
recordEvent(savedWorld, { type: "pin", targetId: savedLoose.id });
savedWorld.grab = { target: savedWorld.bodies[0], point: { x: 0, y: 0 } };
const saved = serializeWorld(savedWorld);
if (saved.version !== 1) throw new Error("saved scenario version is not 1");
for (const key of ["grab", "recordedEvents", "width", "height"]) {
  if (key in saved) throw new Error(`saved scenario carries ${key}`);
}
if (saved.constraints.length === 0) throw new Error("saved scenario carries no constraints");
const savedParticleIds = new Set(saved.particles.map((particle) => particle.id));
for (const constraint of saved.constraints) {
  if (typeof constraint.a !== "number" || typeof constraint.b !== "number") {
    throw new Error("saved constraint endpoints are not particle ids");
  }
  if (!savedParticleIds.has(constraint.a) || !savedParticleIds.has(constraint.b)) {
    throw new Error("saved constraint endpoint is not a saved particle id");
  }
  if (typeof constraint.rest !== "number") throw new Error("saved constraint rest is not a number");
}
const loaded = deserializeWorld(JSON.parse(JSON.stringify(saved)), 960, 540);
if (loaded.tick !== savedWorld.tick || loaded.nextId !== savedWorld.nextId || loaded.seed !== savedWorld.seed) {
  throw new Error("loaded scenario does not match saved tick, nextId or seed");
}
if (JSON.stringify(loaded.settings) !== JSON.stringify(savedWorld.settings)) {
  throw new Error("loaded scenario settings do not match");
}
if (loaded.particles.length !== savedWorld.particles.length || loaded.bodies.length !== savedWorld.bodies.length) {
  throw new Error("loaded scenario counts do not match");
}
if (JSON.stringify(snapshot(loaded)) !== JSON.stringify(snapshot(savedWorld))) {
  throw new Error("loaded scenario positions do not match");
}
for (let index = 0; index < savedWorld.constraints.length; index += 1) {
  const sourceConstraint = savedWorld.constraints[index];
  const loadedConstraint = loaded.constraints[index];
  if (
    loadedConstraint.a.id !== sourceConstraint.a.id ||
    loadedConstraint.b.id !== sourceConstraint.b.id ||
    loadedConstraint.rest !== sourceConstraint.rest
  ) {
    throw new Error(`loaded constraint ${index} differs`);
  }
}
if (loaded.grab !== null || loaded.recordedEvents.length !== 0) {
  throw new Error("loaded scenario did not clear grab and recorded events");
}
savedWorld.grab = null;
for (let tick = 0; tick < 60; tick += 1) {
  stepWorld(savedWorld);
  stepWorld(loaded);
}
if (JSON.stringify(snapshot(loaded)) !== JSON.stringify(snapshot(savedWorld))) {
  throw new Error("loaded scenario positions diverge after stepping");
}
const scenario = serializeScenario(loaded, true);
if (scenario.version !== 1) throw new Error("scenario document version is not 1");
const pausedLoaded = deserializeScenario(JSON.parse(JSON.stringify(scenario)), 390, 844);
if (pausedLoaded.paused !== true) throw new Error("scenario paused state did not round trip");
if (pausedLoaded.world.width !== 390 || pausedLoaded.world.height !== 844) {
  throw new Error("loaded scenario did not take the given width and height");
}
if (JSON.stringify(snapshot(pausedLoaded.world)) !== JSON.stringify(snapshot(loaded))) {
  throw new Error("paused round-trip positions do not match");
}
let versionThrew = false;
try {
  deserializeWorld({ ...saved, version: 2 }, 960, 540);
} catch (error) {
  versionThrew = error.message.includes("unknown scenario version");
}
if (!versionThrew) throw new Error("deserializeWorld accepted version 2");
let missingParticlesThrew = false;
try {
  const missingParticles = { ...saved };
  delete missingParticles.particles;
  deserializeWorld(missingParticles, 960, 540);
} catch (error) {
  missingParticlesThrew = error.message.includes("particles, constraints and bodies must be arrays");
}
if (!missingParticlesThrew) throw new Error("deserializeWorld accepted a document missing particles");
let unknownEndpointThrew = false;
try {
  const badConstraint = { ...saved, constraints: [{ ...saved.constraints[0], a: 999999 }] };
  deserializeWorld(badConstraint, 960, 540);
} catch (error) {
  unknownEndpointThrew = error.message.includes("bad constraint");
}
if (!unknownEndpointThrew) throw new Error("deserializeWorld accepted an unknown constraint endpoint");
let pausedThrew = false;
try {
  deserializeScenario({ ...saved, paused: "yes" }, 960, 540);
} catch (error) {
  pausedThrew = error.message.includes("paused");
}
if (!pausedThrew) throw new Error("deserializeScenario accepted a non-boolean paused");
const live = PRESETS.find((preset) => preset.name === "cloth drape").build(createWorld(SEED, 960, 540));
for (let tick = 0; tick < 40; tick += 1) stepWorld(live);
const replayParticle = live.particles.find((particle) => !particle.pinned);
recordEvent(live, { type: "pin", targetId: replayParticle.id });
for (let tick = 0; tick < 30; tick += 1) stepWorld(live);
recordEvent(live, { type: "unpin", targetId: replayParticle.id });
for (let tick = 0; tick < 20; tick += 1) stepWorld(live);
if (live.recordedEvents.length !== 2) throw new Error("recorded pin and unpin events are missing");
if (live.recordedEvents[0].tick !== 40 || live.recordedEvents[1].tick !== 70) {
  throw new Error("recorded events are stamped at the wrong ticks");
}
const replaySource = { seed: live.seed, preset: "cloth drape", events: live.recordedEvents };
const replayEvents = replaySource.events.slice();
const replayed = replayRecord(replaySource, live.tick, 960, 540);
if (replayed.tick !== live.tick) throw new Error("replayed tick does not match the live tick");
if (JSON.stringify(snapshot(replayed)) !== JSON.stringify(snapshot(live))) {
  throw new Error("replayed positions do not match the live positions");
}
if (JSON.stringify(replayed.recordedEvents) !== JSON.stringify(live.recordedEvents)) {
  throw new Error("replayed world did not preserve recorded events");
}
if (JSON.stringify(replaySource.events) !== JSON.stringify(replayEvents)) {
  throw new Error("replay changed the record's events");
}
if (replayed.grab !== null || replayed.width !== 960 || replayed.height !== 540) {
  throw new Error("replayed world has the wrong grab or dimensions");
}
let replayPresetThrew = false;
try {
  replayRecord({ seed: SEED, preset: "no such preset", events: [] }, 0, 960, 540);
} catch (error) {
  replayPresetThrew = error.message === "unknown preset: no such preset";
}
if (!replayPresetThrew) throw new Error("replayRecord accepted an unknown preset");
console.log("ok");
