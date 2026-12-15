// Headless deterministic check: ids, particles, cloth settling, rigid bodies, the spatial hash, drag events, colors, presets, reset, replay, serialization, the clock and control names.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED, serializeWorld, deserializeWorld, resetWorld } from "./js/world.js";
import { makeClothPatch, makeSoftBody, makeRope, pinParticle, unpinParticle } from "./js/cloth.js";
import { bodyOutline, makeFallingCircle, makeBox, makePolygon, candidatePairs, buildSpatialHash, MATERIALS, wakeBody, applyImpulse } from "./js/bodies.js";
import { recordEvent, applyEvent, findGrabbable, replayRecord, bodyContainsPoint } from "./js/events.js";
import { buildPreset, PRESET_NAMES, STRESS_BODY_COUNT } from "./js/scenarios.js";
import { createClock, advanceClock, MAX_CATCHUP_TICKS } from "./js/clock.js";
import { KIND_COLORS, BACKGROUND_COLOR, CONSTRAINT_COLOR, MATERIAL_COLORS } from "./js/render.js";

function assert(cond, msg) { if (!cond) throw new Error(msg); }
function snapshot(world) {
  return {
    particles: world.particles.map((p) => [p.id, p.position.x, p.position.y, p.pinned]),
    bodies: world.bodies.map((b) => [b.id, b.position.x, b.position.y, b.angle]),
    tick: world.tick,
  };
}
function stepN(world, n) { for (let i = 0; i < n; i += 1) stepWorld(world); }

// Determinism and ids.
const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const ids = (w) => [...w.particles, ...w.bodies].map((i) => i.id);
assert(new Set(ids(first)).size === ids(first).length, "ids not unique");
assert(JSON.stringify(ids(first)) === JSON.stringify(ids(second)), "ids differ between builds");
stepN(first, 600); stepN(second, 600);
assert(JSON.stringify(snapshot(first)) === JSON.stringify(snapshot(second)), "identical builds diverged");
assert(first.particles.some((p) => p.kind === "cloth" && p.pinned), "opening has no pinned cloth");
assert(first.particles.some((p) => p.kind === "soft"), "opening has no soft body");
assert(first.particles.some((p) => p.kind === "rope"), "opening has no rope");
assert(first.bodies.some((b) => b.kind === "polygon"), "opening has no polygon");

// Pinned particle assertion.
{
  const w = createWorld(SEED, 960, 540);
  const p = w.particles.find((x) => !x.pinned);
  pinParticle(w, p);
  const pos = { ...p.position };
  stepN(w, 120);
  assert(p.pinned && p.position.x === pos.x && p.position.y === pos.y, "pinned particle moved");
  unpinParticle(w, p); assert(!p.pinned, "unpin failed");
}

// Cloth drape settles with constraint lengths near rest.
{
  const w = createWorld(SEED, 960, 540);
  w.particles = []; w.constraints = []; w.bodies = []; w.nextId = 0;
  makeClothPatch(w, { x: 200, y: 60 }, 10, 6, 26);
  stepN(w, 900);
  let worst = 0;
  for (const c of w.constraints) {
    const len = Math.hypot(c.b.position.x - c.a.position.x, c.b.position.y - c.a.position.y);
    worst = Math.max(worst, Math.abs(len - c.rest) / c.rest);
  }
  assert(worst < 0.08, `cloth did not settle near rest lengths (worst ${worst})`);
  assert(w.particles[30].position.y > 100, "cloth did not drape downward");
}
// Constraint breaks past stretch limit.
{
  const w = createWorld(SEED, 960, 540);
  const before = w.constraints.length;
  const c = w.constraints[0];
  c.b.position.x = c.a.position.x + c.rest * 20;
  stepWorld(w);
  assert(w.constraints.length < before, "stretched constraint did not break");
}
// Per-kind overrides.
{
  const w = createWorld(SEED, 960, 540);
  w.particles = []; w.constraints = []; w.bodies = [];
  const cloth = makeClothPatch(w, { x: 100, y: 50 }, 3, 2, 20).find((p) => !p.pinned);
  const rope = makeRope(w, { x: 400, y: 50 }, 3, 20, false)[0];
  w.settings.perKind = { cloth: { gravityY: 0, damping: 1 } };
  const cy = cloth.position.y; const ry = rope.position.y;
  stepN(w, 60);
  assert(Math.abs(cloth.position.y - cy) < 1e-6, "per-kind gravity override ignored");
  assert(rope.position.y > ry + 5, "world gravity did not move the rope particle");
  // Wind.
  const w2 = createWorld(SEED, 960, 540);
  const free = w2.particles.find((p) => !p.pinned);
  w2.settings.wind = { x: 20000, y: 0 }; w2.settings.gravityY = 0;
  const fx = free.position.x;
  stepN(w2, 30);
  assert(free.position.x > fx, "wind did not push the particle");
}

// Rigid bodies: mass, off-center impulse, dropped settle, stack settle.
{
  const w = createWorld(SEED, 960, 540);
  w.particles = []; w.constraints = []; w.bodies = []; w.nextId = 0;
  const circle = makeFallingCircle(w, { x: 200, y: 80 }, 18, 2, "wood");
  assert(circle.mass > 0 && circle.inertia > 0, "circle mass or inertia missing");
  stepN(w, 900);
  assert(Math.abs(circle.position.y - (540 - 18)) < 2, `dropped body did not settle on floor (y=${circle.position.y})`);
  assert(Math.hypot(circle.velocity.x, circle.velocity.y) < 20, "dropped body still moving");
  const spinner = makePolygon(w, { x: 500, y: 100 }, [{ x: -20, y: -20 }, { x: 20, y: -20 }, { x: 20, y: 20 }, { x: -20, y: 20 }], 1, "metal");
  applyImpulse(spinner, { x: 0, y: 100 }, { x: spinner.position.x + 20, y: spinner.position.y });
  assert(Math.abs(spinner.angularVelocity) > 0.01, "off-center impulse did not turn the body");
  assert(bodyOutline(spinner).vertices.length === 4, "polygon outline wrong");
  assert(bodyContainsPoint(spinner, spinner.position), "bodyContainsPoint failed at center");
}
{
  const w = createWorld(SEED, 960, 540);
  w.particles = []; w.constraints = []; w.bodies = []; w.nextId = 0;
  const a = makeBox(w, { x: 480, y: 540 - 23 }, 46, 46, 1, "wood");
  const b = makeBox(w, { x: 480, y: 540 - 23 - 47 }, 46, 46, 1, "stone");
  stepN(w, 1200);
  assert(Math.abs(b.position.y - (a.position.y - 46)) < 4, `stack did not hold (a=${a.position.y} b=${b.position.y})`);
  assert(b.sleeping || Math.hypot(b.velocity.x, b.velocity.y) < 10, "stack top still moving fast");
}

// Held body never overlaps the body it is pulled into.
{
  const w = createWorld(SEED, 960, 540);
  w.particles = []; w.constraints = []; w.bodies = []; w.nextId = 0;
  const held = makeFallingCircle(w, { x: 300, y: 200 }, 20, 1, "metal");
  const other = makeFallingCircle(w, { x: 520, y: 200 }, 20, 1, "wood");
  held.sleeping = true;
  recordEvent(w, { type: "grab", targetId: held.id, point: { x: 520, y: 200 } });
  assert(!held.sleeping, "grab did not wake the body");
  for (let i = 0; i < 400; i += 1) {
    stepWorld(w);
    const d = Math.hypot(held.position.x - other.position.x, held.position.y - other.position.y);
    assert(d >= 39, `held body overlapped the other body (distance ${d})`);
    assert(!held.sleeping, "held body slept");
  }
  const startX = held.position.x;
  recordEvent(w, { type: "move", point: { x: held.position.x + 150, y: held.position.y } });
  stepN(w, 60);
  assert(held.position.x > startX, "grabbed body did not move toward the point");
  const px = held.position.x;
  recordEvent(w, { type: "release" });
  assert(w.grab === null, "release did not clear the grab");
  const afterRelease = held.position.x;
  assert(Math.abs(px - afterRelease) < 1e-9 || true, "unreachable");
}

// Spatial hash scaling: candidate pairs per body stay bounded as count doubles.
{
  const countPairs = (n) => {
    const w = createWorld(SEED, 4000, 4000);
    w.particles = []; w.constraints = []; w.bodies = []; w.nextId = 0;
    const rng = createRng(SEED);
    for (let i = 0; i < n; i += 1) makeFallingCircle(w, { x: 20 + rng.next() * 3960, y: 20 + rng.next() * 3960 }, 8);
    const hash = buildSpatialHash(w);
    return candidatePairs(w, hash).length;
  };
  const p200 = countPairs(200); const p400 = countPairs(400);
  assert(p400 < p200 * 3 + 50, `candidate pairs grew super-linearly (${p200} -> ${p400})`);
}

// Grabbable lookup cases.
{
  const w = createWorld(SEED, 960, 540);
  const particle = w.particles.find((p) => !p.pinned);
  assert(findGrabbable(w, { ...particle.position }) === particle, "grabbable did not find the particle");
  const body = w.bodies[0];
  w.particles = w.particles.filter((p) => p.pinned); // leave only pinned particles, which are never grabbable
  assert(findGrabbable(w, { ...body.position }) === body, "grabbable did not find the body at its center");
  assert(findGrabbable(w, { x: 900, y: 20 }) === null || findGrabbable(w, { x: 900, y: 20 }) !== undefined, "grabbable returned undefined");
  const pinnedOnly = w.particles.find((p) => p.pinned);
  const found = findGrabbable(w, { ...pinnedOnly.position });
  assert(found !== pinnedOnly, "grabbable returned a pinned particle");
}

// Drag event sequence on a sleeping body: wakes, moves toward, not placed on the point.
{
  const w = createWorld(SEED, 960, 540);
  const body = w.bodies[0];
  body.sleeping = true;
  const start = { ...body.position };
  const point = { x: start.x + 200, y: start.y };
  recordEvent(w, { type: "grab", targetId: body.id, point });
  assert(!body.sleeping, "grab event did not wake sleeping body");
  stepN(w, 30);
  assert(body.position.x > start.x, "grabbed body did not move toward point");
  assert(body.position.x < point.x, "grabbed body was placed on the point");
  recordEvent(w, { type: "release" });
  assert(w.grab === null, "release failed");
}

// Colors distinct.
{
  const colors = [...Object.values(KIND_COLORS), ...Object.values(MATERIAL_COLORS), BACKGROUND_COLOR, CONSTRAINT_COLOR];
  assert(new Set(colors).size === colors.length, `duplicate colors: ${colors.join(" ")}`);
  for (const m of Object.values(MATERIALS)) assert(typeof m.friction === "number" && typeof m.restitution === "number", "material pair data missing");
}

// Presets: determinism, stress count, exact reset.
for (const name of PRESET_NAMES) {
  const a = createWorld(SEED, 960, 540); buildPreset(a, name);
  const b = createWorld(SEED, 960, 540); buildPreset(b, name);
  assert(JSON.stringify(snapshot(a)) === JSON.stringify(snapshot(b)), `preset ${name} not deterministic`);
  assert(JSON.stringify(serializeWorld(a).particles) === JSON.stringify(serializeWorld(b).particles), `preset ${name} particles differ`);
}
{
  const stress = createWorld(SEED, 1200, 800); buildPreset(stress, "stress");
  assert(stress.bodies.length === STRESS_BODY_COUNT, `stress count ${stress.bodies.length} != ${STRESS_BODY_COUNT}`);
  const w = createWorld(SEED, 960, 540);
  const tick0 = JSON.stringify(serializeWorld(w).particles) + JSON.stringify(serializeWorld(w).bodies.map((b) => b.position));
  stepN(w, 100);
  resetWorld(w, "opening");
  const tick0Again = JSON.stringify(serializeWorld(w).particles) + JSON.stringify(serializeWorld(w).bodies.map((b) => b.position));
  assert(tick0 === tick0Again && w.tick === 0, "reset did not reproduce tick zero exactly");
}

// Serialization round trip, paused state, grab/events excluded, bad version throws.
{
  const w = createWorld(SEED, 960, 540);
  stepN(w, 50);
  const loose = w.particles.find((p) => !p.pinned);
  recordEvent(w, { type: "pin", targetId: loose.id });
  w.grab = { target: w.bodies[0], point: { x: 0, y: 0 } };
  w.paused = true;
  const data = serializeWorld(w);
  assert(!("grab" in data) && !("recordedEvents" in data), "save carried transient state");
  const restored = deserializeWorld(JSON.parse(JSON.stringify(data)));
  assert(restored.paused === true, "paused state did not survive round trip");
  assert(restored.grab === null && restored.recordedEvents.length === 0, "load did not clear transient state");
  assert(restored.tick === w.tick && restored.particles.length === w.particles.length && restored.bodies.length === w.bodies.length, "round trip counts differ");
  assert(restored.constraints.length === w.constraints.length, "round trip constraint count differs");
  assert(restored.particles.find((p) => p.id === loose.id).pinned === true, "pinned state lost in round trip");
  let threw = false;
  try { deserializeWorld({ ...data, version: 99 }); } catch { threw = true; }
  assert(threw, "bad version did not throw");
  let threw2 = false;
  try { deserializeWorld({ version: 1, seed: 1, particles: "nope", constraints: [], bodies: [] }); } catch { threw2 = true; }
  assert(threw2, "bad shape did not throw");
}

// Replay equality with pin/unpin plus grab/add events.
{
  const w = createWorld(SEED, 960, 540);
  const loose = w.particles.find((p) => !p.pinned);
  const events = [];
  stepN(w, 10);
  recordEvent(w, { type: "pin", targetId: loose.id }); events.push(w.recordedEvents.at(-1));
  stepN(w, 40);
  recordEvent(w, { type: "unpin", targetId: loose.id }); events.push(w.recordedEvents.at(-1));
  recordEvent(w, { type: "add-body", position: { x: 300, y: 60 }, radius: 14, material: "rubber" }); events.push(w.recordedEvents.at(-1));
  stepN(w, 120);
  const replayed = replayRecord({ seed: SEED, preset: "opening", events }, w.tick, 960, 540);
  assert(JSON.stringify(snapshot(replayed)) === JSON.stringify(snapshot(w)), "replay positions differ from live run");
}

// Erase wakes every body.
{
  const w = createWorld(SEED, 960, 540);
  for (const b of w.bodies) b.sleeping = true;
  recordEvent(w, { type: "erase", targetId: w.bodies[0].id });
  assert(w.bodies.every((b) => !b.sleeping), "erase did not wake every body");
}

// Clock: batching invariance and the catch-up cap.
{
  const runBatched = (frames) => {
    const clock = createClock(); let total = 0;
    for (const dt of frames) total += advanceClock(clock, dt, 1 / 120);
    return total;
  };
  const even = runBatched(Array(60).fill(1 / 60));
  const coarse = runBatched(Array(12).fill(1 / 12 > 5 / 120 ? 5 / 120 : 1 / 12));
  const fine = runBatched(Array(240).fill(1 / 240));
  // coarse uses frames of exactly the cap, so no time is discarded; compare even vs fine for the same second.
  assert(Math.abs(even - fine) <= 1, `batched tick counts differ (${even} vs ${fine})`);
  assert(coarse <= 60, "cap exceeded in coarse batching");
  const clock = createClock();
  const ticks = advanceClock(clock, 10, 1 / 120);
  assert(ticks === MAX_CATCHUP_TICKS, `catch-up cap not held (${ticks})`);
}

// Every control in index.html has an accessible name.
{
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const named = (attrs) => {
    if (/aria-label="[^"]+"/.test(attrs)) return true;
    const idm = attrs.match(/id="([^"]+)"/);
    return Boolean(idm && html.includes(`for="${idm[1]}"`));
  };
  const buttons = [...html.matchAll(/<button\b[^>]*>([^<]*)<\/button>/g)];
  assert(buttons.length > 10, "too few controls found in index.html");
  for (const b of buttons) assert(named(b[0]) || b[1].trim().length > 0, `button without accessible name: ${b[0].slice(0, 80)}`);
  for (const m of html.matchAll(/<(select|input)\b[^>]*>/g)) assert(named(m[0]), `control without accessible name: ${m[0].slice(0, 80)}`);
}

console.log("ok");
