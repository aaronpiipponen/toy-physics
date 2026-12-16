// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, deserializeWorld, serializeWorld, stepWorld, SEED } from "./js/world.js";
import { PRESETS, replayScenario } from "./js/scenarios.js";
import { pinParticle, unpinParticle } from "./js/cloth.js";
import { applyEvent, recordEvent } from "./js/events.js";
import "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity })),
  };
}

if (PRESETS[0].name !== "Opening") throw new Error("opening preset is not the first preset");
for (const preset of PRESETS) {
  const presetFirst = createWorld(SEED, 960, 540);
  preset.build(presetFirst);
  const presetSecond = createWorld(SEED, 960, 540);
  preset.build(presetSecond);
  const presetA = snapshot(presetFirst);
  const presetB = snapshot(presetSecond);
  if (
    presetA.particles.length === 0 && presetA.bodies.length === 0 ||
    presetA.particles.length !== presetB.particles.length ||
    presetA.bodies.length !== presetB.bodies.length ||
    JSON.stringify(presetA) !== JSON.stringify(presetB)
  ) {
    throw new Error(`preset ${preset.name} build differs between two worlds`);
  }
  if (preset.name === "Opening") {
    const plainOpening = createWorld(SEED, 960, 540);
    if (
      presetA.particles.length !== plainOpening.particles.length ||
      presetA.bodies.length !== plainOpening.bodies.length
    ) {
      throw new Error("opening preset counts differ from the plain opening counts");
    }
  }
  if (preset.name === "Stress" && presetFirst.bodies.length !== 2000) {
    throw new Error("stress preset does not hold exactly 2000 bodies");
  }
}
const ropeDrop = PRESETS.find((preset) => preset.name === "Rope Drop");
const ropeWorld = createWorld(SEED, 960, 540);
ropeDrop.build(ropeWorld);
const ropeStart = snapshot(ropeWorld);
for (let tick = 0; tick < 120; tick += 1) stepWorld(ropeWorld);
const ropeAfter = snapshot(ropeWorld);
let ropeMaxXDisplacement = 0;
for (let index = 0; index < ropeStart.particles.length; index += 1) {
  ropeMaxXDisplacement = Math.max(
    ropeMaxXDisplacement,
    Math.abs(ropeAfter.particles[index].x - ropeStart.particles[index].x),
  );
}
if (!(ropeMaxXDisplacement > 40)) {
  throw new Error(`rope drop particles move at most ${ropeMaxXDisplacement} px in x over 120 ticks`);
}
const stackCorner = PRESETS.find((preset) => preset.name === "Stack Corner");
const stackWorld = createWorld(SEED, 960, 540);
stackCorner.build(stackWorld);
for (let tick = 0; tick < 400; tick += 1) stepWorld(stackWorld);
const stackSnapshot = snapshot(stackWorld);
const stackDistinct = new Set(
  stackSnapshot.bodies.map((body) => `${Math.round(body.x)},${Math.round(body.y)}`),
);
const stackYs = stackSnapshot.bodies.map((body) => body.y);
const stackVerticalSpan = Math.max(...stackYs) - Math.min(...stackYs);
if (
  stackWorld.bodies.length !== 16 ||
  stackDistinct.size < 14 ||
  stackVerticalSpan < 70
) {
  throw new Error(
    `stack corner holds ${stackWorld.bodies.length} bodies at ${stackDistinct.size} positions over a ${stackVerticalSpan} px vertical span at tick 400`,
  );
}
const clothDrape = PRESETS.find((preset) => preset.name === "Cloth Drape");
const drapeWorld = createWorld(SEED, 960, 540);
clothDrape.build(drapeWorld);
const drapeTickZero = snapshot(drapeWorld);
const resetWorld = createWorld(SEED, 960, 540);
clothDrape.build(resetWorld);
if (resetWorld.tick !== 0 || JSON.stringify(snapshot(resetWorld)) !== JSON.stringify(drapeTickZero)) {
  throw new Error("reset does not reproduce the Cloth Drape tick zero positions");
}

const idWorld = createWorld(SEED, 960, 540);
const liveIds = [
  ...idWorld.particles.map((particle) => particle.id),
  ...idWorld.bodies.map((body) => body.id),
];
if (
  !liveIds.every((id) => Number.isInteger(id)) ||
  new Set(liveIds).size !== liveIds.length ||
  !liveIds.every((id) => id < idWorld.nextId)
) {
  throw new Error("live particle and body ids are not distinct integers below nextId");
}
for (const items of [idWorld.particles, idWorld.bodies]) {
  for (let index = 1; index < items.length; index += 1) {
    if (items[index].id <= items[index - 1].id) {
      throw new Error("live ids do not increase in array order");
    }
  }
}
const pinTarget = idWorld.particles.find((particle) => particle.pinned === false);
pinTarget.previous.x = pinTarget.position.x + 25;
pinTarget.previous.y = pinTarget.position.y + 25;
pinParticle(idWorld, pinTarget);
if (
  pinTarget.pinned !== true ||
  pinTarget.previous.x !== pinTarget.position.x ||
  pinTarget.previous.y !== pinTarget.position.y ||
  pinTarget.previous === pinTarget.position
) {
  throw new Error("pinParticle does not pin and copy position values into previous");
}
pinTarget.previous.x = pinTarget.position.x + 25;
pinTarget.previous.y = pinTarget.position.y + 25;
const pinTargetPositionBeforeUnpin = { ...pinTarget.position };
unpinParticle(idWorld, pinTarget);
if (
  pinTarget.pinned !== false ||
  pinTarget.previous.x !== pinTargetPositionBeforeUnpin.x + 25 ||
  pinTarget.previous.y !== pinTargetPositionBeforeUnpin.y + 25 ||
  pinTarget.position.x !== pinTargetPositionBeforeUnpin.x ||
  pinTarget.position.y !== pinTargetPositionBeforeUnpin.y
) {
  throw new Error("unpinParticle changes pinned and leaves the offset previous and position untouched");
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
if (!Array.isArray(first.recordedEvents) || first.recordedEvents.length !== 0) {
  throw new Error(`built world recordedEvents is not an empty array: ${String(first.recordedEvents)}`);
}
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
const roundTripWorld = createWorld(SEED, 960, 540);
clothDrape.build(roundTripWorld);
for (let tick = 0; tick < 30; tick += 1) stepWorld(roundTripWorld);
roundTripWorld.settings.windX = 7;
const savedScenario = serializeWorld(roundTripWorld, true);
const savedData = JSON.parse(JSON.stringify(savedScenario));
const restoredWorld = deserializeWorld(savedData, 960, 540);
if (!Array.isArray(restoredWorld.recordedEvents) || restoredWorld.recordedEvents.length !== 0) {
  throw new Error(`restored world recordedEvents is not an empty array: ${String(restoredWorld.recordedEvents)}`);
}
if (restoredWorld.tick !== roundTripWorld.tick) throw new Error("restored tick differs from saved tick");
if (JSON.stringify(restoredWorld.settings) !== JSON.stringify(roundTripWorld.settings)) {
  throw new Error("restored settings differ from saved settings");
}
if (savedData.paused !== true) throw new Error("paused state does not survive the JSON round trip that feeds the load");
if (restoredWorld.particles.length !== roundTripWorld.particles.length) {
  throw new Error("restored particle count differs from saved particle count");
}
const withKnownPreset = deserializeWorld({ ...savedData, preset: "Stack Corner" }, 960, 540);
if (
  withKnownPreset.tick !== savedData.tick ||
  withKnownPreset.particles.length !== savedData.particles.length
) {
  throw new Error("a saved scenario with a known preset field restores a different tick or particle count");
}
const withUnknownPreset = deserializeWorld({ ...savedData, preset: "No Such Preset" }, 960, 540);
if (
  withUnknownPreset.tick !== savedData.tick ||
  withUnknownPreset.particles.length !== savedData.particles.length
) {
  throw new Error("a saved scenario with an unknown preset field restores a different tick or particle count");
}
for (let index = 0; index < roundTripWorld.particles.length; index += 1) {
  const savedParticle = roundTripWorld.particles[index];
  const restoredParticle = restoredWorld.particles[index];
  if (
    JSON.stringify(restoredParticle.position) !== JSON.stringify(savedParticle.position) ||
    JSON.stringify(restoredParticle.previous) !== JSON.stringify(savedParticle.previous) ||
    restoredParticle.pinned !== savedParticle.pinned
  ) {
    throw new Error(`restored particle ${index} differs from saved particle`);
  }
}
if (restoredWorld.bodies.length !== roundTripWorld.bodies.length) {
  throw new Error("restored body count differs from saved body count");
}
for (let index = 0; index < roundTripWorld.bodies.length; index += 1) {
  const savedBody = roundTripWorld.bodies[index];
  const restoredBody = restoredWorld.bodies[index];
  if (
    restoredBody.kind !== savedBody.kind ||
    JSON.stringify(restoredBody.position) !== JSON.stringify(savedBody.position) ||
    JSON.stringify(restoredBody.velocity) !== JSON.stringify(savedBody.velocity) ||
    restoredBody.radius !== savedBody.radius
  ) {
    throw new Error(`restored body ${index} differs from saved body`);
  }
}
if (restoredWorld.constraints.length !== savedScenario.constraints.length) {
  throw new Error("restored constraint count differs from saved constraint count");
}
for (let index = 0; index < savedScenario.constraints.length; index += 1) {
  const savedConstraint = savedScenario.constraints[index];
  const restoredConstraint = restoredWorld.constraints[index];
  if (
    restoredConstraint.rest !== savedConstraint.rest ||
    restoredConstraint.a !== restoredWorld.particles[savedConstraint.a] ||
    restoredConstraint.b !== restoredWorld.particles[savedConstraint.b]
  ) {
    throw new Error(`restored constraint ${index} differs from saved constraint`);
  }
}
let wrongVersionThrew = false;
try {
  deserializeWorld({ ...savedScenario, version: 2 }, 960, 540);
} catch {
  wrongVersionThrew = true;
}
if (!wrongVersionThrew) throw new Error("deserializeWorld accepts a wrong version");
const brokenShape = { ...savedScenario };
delete brokenShape.particles;
let brokenShapeThrew = false;
try {
  deserializeWorld(brokenShape, 960, 540);
} catch {
  brokenShapeThrew = true;
}
if (!brokenShapeThrew) throw new Error("deserializeWorld accepts a broken shape");
const eventWorld = createWorld(SEED, 960, 540);
clothDrape.build(eventWorld);
const eventTarget = eventWorld.particles.find((particle) => particle.pinned === true);
const targetId = eventTarget.id;
for (let tick = 0; tick < 5; tick += 1) stepWorld(eventWorld);
recordEvent(eventWorld, { type: "unpin", targetId });
if (eventTarget.pinned !== false) throw new Error("recorded unpin event does not release the pin");
if (eventWorld.recordedEvents.length !== 1) throw new Error("recorded unpin event count is not one");
const unpinEvent = eventWorld.recordedEvents[0];
if (unpinEvent.type !== "unpin" || unpinEvent.tick !== 5 || unpinEvent.targetId !== targetId) {
  throw new Error("recorded unpin event does not carry its type, tick and targetId");
}
for (let tick = 5; tick < 20; tick += 1) stepWorld(eventWorld);
recordEvent(eventWorld, { type: "pin", targetId });
if (eventTarget.pinned !== true) throw new Error("recorded pin event does not pin the particle");
if (eventWorld.recordedEvents.length !== 2) throw new Error("recorded pin event count is not two");
let unknownTargetThrew = false;
try {
  recordEvent(eventWorld, { type: "pin", targetId: -1 });
} catch {
  unknownTargetThrew = true;
}
if (!unknownTargetThrew) throw new Error("recordEvent accepts an unknown targetId");
if (eventWorld.recordedEvents.length !== 2) throw new Error("a rejected event enters recordedEvents");
let unknownTypeThrew = false;
try {
  applyEvent(eventWorld, { type: "grab", tick: 20, targetId });
} catch {
  unknownTypeThrew = true;
}
if (!unknownTypeThrew) throw new Error("applyEvent accepts an unknown event type");
let badTickThrew = false;
try {
  applyEvent(eventWorld, { type: "pin", tick: -1, targetId });
} catch {
  badTickThrew = true;
}
if (!badTickThrew) throw new Error("applyEvent accepts a bad tick");
let missingTargetThrew = false;
try {
  applyEvent(eventWorld, { type: "pin", tick: 20 });
} catch {
  missingTargetThrew = true;
}
if (!missingTargetThrew) throw new Error("applyEvent accepts a pin event without a targetId");
const restoredParticleZeroPinned = restoredWorld.particles[0].pinned;
let missingTargetRestoredThrew = false;
try {
  applyEvent(restoredWorld, { type: "pin", tick: 20 });
} catch {
  missingTargetRestoredThrew = true;
}
if (!missingTargetRestoredThrew) throw new Error("applyEvent accepts a pin event without a targetId on a restored world");
if (restoredWorld.particles[0].pinned !== restoredParticleZeroPinned) {
  throw new Error("applyEvent without a targetId pins particle 0 of a restored world");
}
const replayWorld = createWorld(SEED, 960, 540);
clothDrape.build(replayWorld);
const replayTarget = replayWorld.particles.find((particle) => particle.pinned === true);
const replayTargetId = replayTarget.id;
for (let tick = 0; tick < 5; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "unpin", targetId: replayTargetId });
for (let tick = 5; tick < 20; tick += 1) stepWorld(replayWorld);
recordEvent(replayWorld, { type: "pin", targetId: replayTargetId });
for (let tick = 20; tick < 60; tick += 1) stepWorld(replayWorld);
const recordEvents = [...replayWorld.recordedEvents];
const expected = snapshot(replayWorld);
const replayed = replayScenario(
  { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: recordEvents },
  60,
);
if (
  replayed.tick !== 60 ||
  JSON.stringify(snapshot(replayed)) !== JSON.stringify(expected) ||
  replayed.recordedEvents.length !== recordEvents.length ||
  JSON.stringify(replayed.recordedEvents) !== JSON.stringify(recordEvents) ||
  replayed.particles.find((particle) => particle.id === replayTargetId).pinned !== true
) {
  throw new Error("replay does not reproduce positions at the checked tick, recorded events or end pin state");
}
recordEvent(replayWorld, { type: "unpin", targetId: replayTargetId });
const expectedAtTarget = snapshot(replayWorld);
const replayedAtTarget = replayScenario(
  { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [...replayWorld.recordedEvents] },
  60,
);
if (
  JSON.stringify(replayedAtTarget.recordedEvents) !== JSON.stringify(replayWorld.recordedEvents) ||
  replayedAtTarget.particles.find((particle) => particle.id === replayTargetId).pinned !== false ||
  JSON.stringify(snapshot(replayedAtTarget)) !== JSON.stringify(expectedAtTarget)
) {
  throw new Error("replay does not apply an event stamped at the target tick");
}
let pastTargetThrew = false;
try {
  replayScenario(
    { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [{ type: "unpin", tick: 61, targetId: replayTargetId }] },
    60,
  );
} catch {
  pastTargetThrew = true;
}
if (!pastTargetThrew) throw new Error("replayScenario accepts an event past the target tick");
let malformedEntryThrew = false;
try {
  replayScenario(
    { seed: SEED, preset: "Cloth Drape", width: 960, height: 540, events: [null] },
    60,
  );
} catch {
  malformedEntryThrew = true;
}
if (!malformedEntryThrew) throw new Error("replayScenario accepts a non-object event entry");
let unknownPresetThrew = false;
try {
  replayScenario({ seed: SEED, preset: "No Such Preset", width: 960, height: 540, events: [] }, 60);
} catch {
  unknownPresetThrew = true;
}
if (!unknownPresetThrew) throw new Error("replayScenario accepts an unknown preset");
let unknownReplayTargetThrew = false;
try {
  applyEvent(replayed, { type: "pin", tick: 60, targetId: -1 });
} catch {
  unknownReplayTargetThrew = true;
}
if (!unknownReplayTargetThrew) throw new Error("applyEvent accepts an unknown replay targetId");
console.log("ok");
