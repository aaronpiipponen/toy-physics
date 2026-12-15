// The DOM free fixed step world, its step loop and scenario serialization.
import { createRng } from "./rng.js";
import { solveClothConstraints } from "./cloth.js";
import { stepRigidBodies, wakeBody, bodyRadius } from "./bodies.js";
import { buildPreset, createOpeningScene } from "./scenarios.js";

/** Return the fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** Return the number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** Return the fixed seed of the opening scene. */
export const SEED = 1234;

/** Return the share of the remaining gap a grab closes in one substep, from 0 to 1. */
export const GRAB_EASE = 0.25;

/** Return the rate in 1/s at which a grabbed body's target velocity closes its gap to the pointer. */
export const GRAB_PULL_RATE = 12;

/** Return the scenario save format version written by serializeWorld. */
export const SCENARIO_FORMAT_VERSION = 1;
/** Alias of SCENARIO_FORMAT_VERSION. */
export const FORMAT_VERSION = SCENARIO_FORMAT_VERSION;

/** Default world settings: gravity and wind in pixels per second squared (windX has no default force of zero), damping is the per-substep velocity share kept, constraintIterations counts solver passes per substep, stretchLimit is the stretch ratio past which a constraint breaks, and perKind overrides gravityY and damping for one particle kind. */
export function defaultSettings() {
  return {
    gravityY: 900,
    damping: 0.99,
    windX: 0,
    windY: 0,
    wind: { x: 0, y: 0 },
    constraintIterations: 3,
    stretchLimit: 6,
    perKind: {},
  };
}

/**
 * Create a world of the given pixel size seeded by seed and populate it with the opening preset. `nextId` hands every particle and body a unique integer id in build order. `grab` is null or `{ target, point }` and is transient input state, never saved. `recordedEvents` holds the input events applied so far, as `js/events.js` describes. `paused` is the paused or playing state carried by a saved scenario.
 */
export function createWorld(seed, width, height) {
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    nextId: 0,
    grab: null,
    recordedEvents: [],
    paused: false,
    preset: "opening",
    settings: defaultSettings(),
    particles: [],
    constraints: [],
    bodies: [],
    trails: new Map(),
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the opening preset scene. */
export function createOpeningState(world) {
  createOpeningScene(world);
  world.preset = "opening";
  return world;
}

function kindGravity(world, particle) {
  const s = world.settings;
  if (typeof particle.gravityY === "number") return particle.gravityY;
  const per = s.perKind?.[particle.kind];
  if (typeof per?.gravityY === "number") return per.gravityY;
  if (typeof s.perKindGravity?.[particle.kind] === "number") return s.perKindGravity[particle.kind];
  if (typeof s.gravityByKind?.[particle.kind] === "number") return s.gravityByKind[particle.kind];
  if (typeof s.gravity?.[particle.kind] === "number") return s.gravity[particle.kind];
  return s.gravityY ?? 900;
}

function kindDamping(world, particle) {
  const s = world.settings;
  if (typeof particle.damping === "number") return particle.damping;
  const per = s.perKind?.[particle.kind];
  if (typeof per?.damping === "number") return per.damping;
  if (typeof s.perKindDamping?.[particle.kind] === "number") return s.perKindDamping[particle.kind];
  if (typeof s.dampingByKind?.[particle.kind] === "number") return s.dampingByKind[particle.kind];
  return s.damping ?? 0.99;
}

function windOf(world) {
  const s = world.settings;
  if (s.wind && typeof s.wind === "object") return { x: s.wind.x || 0, y: s.wind.y || 0 };
  return { x: s.windX || 0, y: s.windY || 0 };
}

/** Integrate verlet particles for one substep with per-kind gravity and damping overrides and wind. */
function integrateParticles(world, dt) {
  const wind = windOf(world);
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const damping = kindDamping(world, particle);
    const vx = (particle.position.x - particle.previous.x) * damping;
    const vy = (particle.position.y - particle.previous.y) * damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + wind.x * dt * dt;
    particle.position.y += vy + (kindGravity(world, particle) + wind.y) * dt * dt;
  }
}

/**
 * Pull the grabbed target toward the grab point for one substep. A particle moves part of the way with no velocity left over. A body is woken and its velocity eases toward the point; its position is never set, so it stays a live body.
 */
function pullGrab(world) {
  if (world.grab === null) return;
  const { target, point } = world.grab;
  if ("velocity" in target) {
    wakeBody(target);
    const wantX = (point.x - target.position.x) * GRAB_PULL_RATE;
    const wantY = (point.y - target.position.y) * GRAB_PULL_RATE;
    target.velocity.x += (wantX - target.velocity.x) * GRAB_EASE;
    target.velocity.y += (wantY - target.velocity.y) * GRAB_EASE;
    return;
  }
  target.position.x += (point.x - target.position.x) * GRAB_EASE;
  target.position.y += (point.y - target.position.y) * GRAB_EASE;
  target.previous.x = target.position.x;
  target.previous.y = target.position.y;
}

/** Clamp particles inside the world walls and floor. */
function collideParticles(world) {
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    if (particle.position.y > world.height) { particle.position.y = world.height; particle.previous.y = world.height; }
    if (particle.position.y < 0) { particle.position.y = 0; particle.previous.y = 0; }
    if (particle.position.x < 0) { particle.position.x = 0; particle.previous.x = 0; }
    else if (particle.position.x > world.width) { particle.position.x = world.width; particle.previous.x = world.width; }
  }
}

function recordTrails(world) {
  if (!world.settings.showTrails) return;
  if (!world.trails) world.trails = new Map();
  const add = (item) => {
    const key = item.id;
    if (!world.trails.has(key)) world.trails.set(key, []);
    const trail = world.trails.get(key);
    trail.push({ x: item.position.x, y: item.position.y });
    while (trail.length > 24) trail.shift();
  };
  for (const p of world.particles) add(p);
  for (const b of world.bodies) add(b);
}

/** Advance the world by exactly one fixed tick: verlet particles, the grab pull, rigid bodies, constraints and wall collision, in substeps. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    pullGrab(world);
    solveClothConstraints(world, world.settings.constraintIterations ?? 3);
    collideParticles(world);
  }
  stepRigidBodies(world, FIXED_DT);
  if (world.grab && "velocity" in world.grab.target) wakeBody(world.grab.target);
  world.tick += 1;
  recordTrails(world);
}

/** Clamp every particle and body inside the world after its width or height changed, keeping world scale. */
export function clampWorldContents(world) {
  for (const particle of world.particles) {
    particle.position.x = Math.max(0, Math.min(world.width, particle.position.x));
    particle.position.y = Math.max(0, Math.min(world.height, particle.position.y));
    particle.previous.x = Math.max(0, Math.min(world.width, particle.previous.x));
    particle.previous.y = Math.max(0, Math.min(world.height, particle.previous.y));
  }
  for (const body of world.bodies) {
    const r = bodyRadius(body);
    body.position.x = Math.max(r, Math.min(Math.max(r, world.width - r), body.position.x));
    body.position.y = Math.max(r, Math.min(Math.max(r, world.height - r), body.position.y));
  }
}

/**
 * Serialize the world to plain JSON carrying the format version, seed, tick, nextId, settings, width and height, preset, paused state, every particle, every constraint with endpoint ids and rest length, and every body. The transient grab and recorded events are never included.
 */
export function serializeWorld(world) {
  return {
    version: SCENARIO_FORMAT_VERSION,
    formatVersion: SCENARIO_FORMAT_VERSION,
    seed: world.seed,
    tick: world.tick,
    nextId: world.nextId,
    width: world.width,
    height: world.height,
    preset: world.preset || "opening",
    paused: Boolean(world.paused),
    playing: !world.paused,
    settings: JSON.parse(JSON.stringify(world.settings)),
    particles: world.particles.map((p) => ({
      id: p.id, kind: p.kind || "particle", pinned: Boolean(p.pinned),
      position: { ...p.position }, previous: { ...p.previous },
      ...(typeof p.gravityY === "number" ? { gravityY: p.gravityY } : {}),
      ...(typeof p.damping === "number" ? { damping: p.damping } : {}),
    })),
    constraints: world.constraints.map((c) => ({
      aId: c.a.id, bId: c.b.id, a: c.a.id, b: c.b.id, rest: c.rest,
      ...(c.breakStretch !== undefined ? { breakStretch: c.breakStretch } : {}),
    })),
    bodies: world.bodies.map((b) => ({
      id: b.id, kind: b.kind, position: { ...b.position }, velocity: { ...b.velocity },
      angle: b.angle || 0, angularVelocity: b.angularVelocity || 0,
      radius: b.radius, vertices: b.vertices ? b.vertices.map((v) => ({ ...v })) : undefined,
      density: b.density, material: b.material, mass: b.mass, inertia: b.inertia,
      sleeping: Boolean(b.sleeping),
    })),
  };
}

function need(condition, message) { if (!condition) throw new Error(`bad scenario data: ${message}`); }

/**
 * Rebuild a world from data shaped like serializeWorld output. Throws loudly on a bad shape or version. The load clears grab and recorded events; the paused or playing state is restored. Width and height fall back to the supplied size only when the data does not carry them.
 */
export function deserializeWorld(data, width = 960, height = 540) {
  need(data && typeof data === "object", "top level must be an object");
  const version = data.version ?? data.formatVersion;
  need(version === SCENARIO_FORMAT_VERSION, `unsupported version ${version}`);
  need(typeof data.seed === "number", "seed must be a number");
  need(Array.isArray(data.particles), "particles must be an array");
  need(Array.isArray(data.constraints), "constraints must be an array");
  need(Array.isArray(data.bodies), "bodies must be an array");
  const world = {
    seed: data.seed,
    rng: createRng(data.seed),
    tick: typeof data.tick === "number" ? data.tick : 0,
    width: typeof data.width === "number" ? data.width : width,
    height: typeof data.height === "number" ? data.height : height,
    nextId: typeof data.nextId === "number" ? data.nextId : 0,
    grab: null,
    recordedEvents: [],
    paused: data.paused !== undefined ? Boolean(data.paused) : data.playing !== undefined ? !data.playing : false,
    preset: data.preset || "opening",
    settings: { ...defaultSettings(), ...(data.settings || {}) },
    particles: [], constraints: [], bodies: [],
    trails: new Map(),
  };
  // Settings wind/perKind objects from JSON replace defaults wholesale; re-add missing keys kept above.
  const byId = new Map();
  for (const p of data.particles) {
    need(p && typeof p.id === "number" && p.position && typeof p.position.x === "number" && typeof p.position.y === "number", "particle shape");
    const particle = {
      id: p.id, kind: p.kind || "particle", pinned: Boolean(p.pinned),
      position: { x: p.position.x, y: p.position.y },
      previous: p.previous ? { x: p.previous.x, y: p.previous.y } : { ...p.position },
    };
    if (typeof p.gravityY === "number") particle.gravityY = p.gravityY;
    if (typeof p.damping === "number") particle.damping = p.damping;
    world.particles.push(particle); byId.set(particle.id, particle);
  }
  for (const c of data.constraints) {
    const aId = c.aId ?? c.a; const bId = c.bId ?? c.b;
    need(byId.has(aId) && byId.has(bId), "constraint endpoint id is unknown");
    need(typeof c.rest === "number", "constraint rest length must be a number");
    const constraint = { a: byId.get(aId), b: byId.get(bId), rest: c.rest };
    if (c.breakStretch !== undefined) constraint.breakStretch = c.breakStretch;
    world.constraints.push(constraint);
  }
  for (const b of data.bodies) {
    need(b && typeof b.id === "number" && b.position && typeof b.position.x === "number", "body shape");
    need(b.kind === "circle" || b.kind === "polygon", `unknown body kind ${b.kind}`);
    const body = {
      id: b.id, kind: b.kind,
      position: { x: b.position.x, y: b.position.y },
      velocity: b.velocity ? { x: b.velocity.x, y: b.velocity.y } : { x: 0, y: 0 },
      angle: b.angle || 0, angularVelocity: b.angularVelocity || 0,
      density: b.density ?? 1, material: b.material || "default",
      mass: b.mass ?? 1, inertia: b.inertia ?? 1,
      sleeping: Boolean(b.sleeping), sleepTimer: 0,
    };
    if (b.kind === "circle") { need(typeof b.radius === "number", "circle radius"); body.radius = b.radius; }
    else { need(Array.isArray(b.vertices) && b.vertices.length >= 3, "polygon vertices"); body.vertices = b.vertices.map((v) => ({ x: v.x, y: v.y })); }
    body.invMass = body.mass > 0 ? 1 / body.mass : 0;
    body.invInertia = body.inertia > 0 ? 1 / body.inertia : 0;
    world.bodies.push(body);
  }
  if (!world.nextId) {
    let max = -1;
    for (const item of [...world.particles, ...world.bodies]) max = Math.max(max, item.id);
    world.nextId = max + 1;
  }
  world.rng = createRng(world.seed);
  // Advance the rng stream is not part of saved state; a rebuilt rng from the seed keeps loads deterministic.
  return world;
}

/** Rebuild the selected preset on the world at tick zero, clearing grab and recorded events. Throws on an unknown preset. */
export function resetWorld(world, preset = world.preset || "opening") {
  const settings = world.settings; const paused = world.paused;
  buildPreset(world, preset);
  world.settings = settings; world.paused = paused;
  world.grab = null; world.recordedEvents = [];
  return world;
}
