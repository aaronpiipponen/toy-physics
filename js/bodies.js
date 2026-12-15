// Rigid circle and convex-polygon bodies, materials, the spatial hash, SAT contacts and the impulse step for the world.

/** Materials keyed by name. Each entry carries friction coefficients, restitution both from 0 to 1, and a distinct display color. */
export const MATERIALS = {
  default: { color: "#e8e6df", friction: 0.4, restitution: 0.2 },
  wood: { color: "#c98a4b", friction: 0.6, restitution: 0.1 },
  rubber: { color: "#d94f6a", friction: 0.9, restitution: 0.8 },
  metal: { color: "#7fb3d5", friction: 0.25, restitution: 0.35 },
  ice: { color: "#a9e8e0", friction: 0.05, restitution: 0.15 },
  stone: { color: "#9a9aa5", friction: 0.7, restitution: 0.05 },
};

/** Return friction and restitution for a material pair: friction is the geometric mean, restitution the larger value. Values are unitless between 0 and 1. */
export function materialPair(a, b) {
  const ma = MATERIALS[a] || MATERIALS.default;
  const mb = MATERIALS[b] || MATERIALS.default;
  return { friction: Math.sqrt(ma.friction * mb.friction), restitution: Math.max(ma.restitution, mb.restitution) };
}

function polygonMassData(vertices, density) {
  let area2 = 0; let cx = 0; let cy = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const p = vertices[i]; const q = vertices[(i + 1) % vertices.length];
    const cross = p.x * q.y - q.x * p.y;
    area2 += cross; cx += (p.x + q.x) * cross; cy += (p.y + q.y) * cross;
  }
  const area = area2 / 2;
  if (Math.abs(area) < 1e-9) throw new Error("polygon area is zero");
  const center = { x: cx / (6 * area), y: cy / (6 * area) };
  // Second moment about the centroid, using vertices recentered on it.
  let moment = 0;
  const local = vertices.map((v) => ({ x: v.x - center.x, y: v.y - center.y }));
  for (let i = 0; i < local.length; i += 1) {
    const p = local[i]; const q = local[(i + 1) % local.length];
    const cross = p.x * q.y - q.x * p.y;
    moment += cross * (p.x * p.x + p.x * q.x + q.x * q.x + p.y * p.y + p.y * q.y + q.y * q.y);
  }
  const mass = Math.abs(area) * density;
  const inertia = Math.abs(moment) / 12 * density;
  return { local, center, area: Math.abs(area), mass, inertia };
}

function finishBody(world, body) {
  body.angle = body.angle || 0;
  body.angularVelocity = body.angularVelocity || 0;
  body.sleeping = false;
  body.sleepTimer = 0;
  body.velocity = body.velocity || { x: 0, y: 0 };
  body.invMass = body.mass > 0 ? 1 / body.mass : 0;
  body.invInertia = body.inertia > 0 ? 1 / body.inertia : 0;
  world.bodies.push(body);
  return body;
}

/** Append one rigid circle with zero velocity, a fresh world id and an awake state; mass and inertia come from its area and density. Density defaults to 1 and material to "default"; an unknown material throws. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(radius > 0)) throw new Error("circle radius must be positive");
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const area = Math.PI * radius * radius;
  const mass = area * density * 0.01;
  const inertia = 0.5 * mass * radius * radius;
  return finishBody(world, {
    id: world.nextId++, kind: "circle", position: { x: position.x, y: position.y },
    radius, density, material, mass, inertia,
  });
}

/**
 * Append one rigid convex polygon whose local vertices are given around its own centroid (the centroid is computed and the vertices stored recentered). Zero velocity, a fresh id, awake. An unknown material or a zero-area polygon throws.
 */
export function makePolygon(world, position, vertices, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  if (!Array.isArray(vertices) || vertices.length < 3) throw new Error("polygon needs at least three vertices");
  const data = polygonMassData(vertices.map((v) => ({ x: v.x, y: v.y })), density);
  return finishBody(world, {
    id: world.nextId++, kind: "polygon", position: { x: position.x, y: position.y },
    vertices: data.local, density, material, mass: data.mass * 0.01, inertia: data.inertia * 0.01,
  });
}

/** Append an axis-aligned rigid box of the given width and height in pixels through the one polygon maker. */
export function makeBox(world, position, width, height, density = 1, material = "default") {
  const hw = width / 2; const hh = height / 2;
  return makePolygon(world, position, [{ x: -hw, y: -hh }, { x: hw, y: -hh }, { x: hw, y: hh }, { x: -hw, y: hh }], density, material);
}

/** Return a body's collision outline in world space for circle or polygon bodies; the renderer and debug draw use it. Throws on an unknown kind. */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const c = Math.cos(body.angle); const s = Math.sin(body.angle);
    const vertices = body.vertices.map((v) => ({
      x: body.position.x + v.x * c - v.y * s,
      y: body.position.y + v.x * s + v.y * c,
    }));
    return { kind: "polygon", center: { x: body.position.x, y: body.position.y }, position: { x: body.position.x, y: body.position.y }, vertices, points: vertices, angle: body.angle };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Wake a body so it integrates again and clears its sleep timer. */
export function wakeBody(body) { body.sleeping = false; body.sleepTimer = 0; }

/** Apply an impulse at a world point: linear velocity changes by impulse over mass, and an off-center impulse also changes angular velocity. */
export function applyImpulse(body, impulse, point) {
  if (body.sleeping) wakeBody(body);
  body.velocity.x += impulse.x * body.invMass;
  body.velocity.y += impulse.y * body.invMass;
  const rx = point.x - body.position.x; const ry = point.y - body.position.y;
  body.angularVelocity += (rx * impulse.y - ry * impulse.x) * body.invInertia;
}

/** Return the axis-aligned bounding radius of a body in pixels. */
export function bodyRadius(body) {
  if (body.kind === "circle") return body.radius;
  let r = 0;
  for (const v of body.vertices) r = Math.max(r, Math.hypot(v.x, v.y));
  return r;
}

/** Rebuild the spatial hash for the current body positions. Cell size is in pixels, default 32, so candidate pairs stay near-linear for small bodies; larger bodies span several cells. Returns a Map from cell key to an array of bodies. */
export function buildSpatialHash(world, cellSize = 32) {
  const hash = new Map();
  for (const body of world.bodies) {
    const r = bodyRadius(body);
    const minCx = Math.floor((body.position.x - r) / cellSize);
    const maxCx = Math.floor((body.position.x + r) / cellSize);
    const minCy = Math.floor((body.position.y - r) / cellSize);
    const maxCy = Math.floor((body.position.y + r) / cellSize);
    for (let cx = minCx; cx <= maxCx; cx += 1) {
      for (let cy = minCy; cy <= maxCy; cy += 1) {
        const key = `${cx},${cy}`;
        if (!hash.has(key)) hash.set(key, []);
        hash.get(key).push(body);
      }
    }
  }
  hash.cellSize = cellSize;
  return hash;
}

/** Return candidate body pairs from a spatial hash, each pair once, ordered by the smaller then larger body id. Pairs are `[a, b]` body objects. Neighbors are gathered per body in id order, which keeps the output deterministic without a global sort. */
export function candidatePairs(world, hash = buildSpatialHash(world)) {
  const cellSize = hash.cellSize || 32;
  const bodies = [...world.bodies].sort((x, y) => x.id - y.id);
  const byId = new Map(bodies.map((b) => [b.id, b]));
  const pairs = [];
  for (const a of bodies) {
    const r = bodyRadius(a);
    const minCx = Math.floor((a.position.x - r) / cellSize);
    const maxCx = Math.floor((a.position.x + r) / cellSize);
    const minCy = Math.floor((a.position.y - r) / cellSize);
    const maxCy = Math.floor((a.position.y + r) / cellSize);
    const seen = new Set();
    for (let cx = minCx; cx <= maxCx; cx += 1) {
      for (let cy = minCy; cy <= maxCy; cy += 1) {
        const cell = hash.get(`${cx},${cy}`);
        if (!cell) continue;
        for (const b of cell) if (b.id > a.id) seen.add(b.id);
      }
    }
    const neighborIds = [...seen].sort((x, y) => x - y);
    for (const id of neighborIds) pairs.push([a, byId.get(id)]);
  }
  return pairs;
}

/** Alias of candidatePairs for callers naming the broadphase report. */
export const findCandidatePairs = candidatePairs;

function project(vertices, ax, ay) {
  let min = Infinity; let max = -Infinity;
  for (const v of vertices) { const d = v.x * ax + v.y * ay; if (d < min) min = d; if (d > max) max = d; }
  return { min, max };
}

function circleVertices(outline) {
  // Four extreme points are enough for SAT projection of a circle onto an axis.
  const { center: c, radius: r } = outline;
  return [{ x: c.x - r, y: c.y }, { x: c.x + r, y: c.y }, { x: c.x, y: c.y - r }, { x: c.x, y: c.y + r }];
}

/**
 * Narrowphase contact between two bodies, or null when they do not overlap. A contact is `{ a, b, normal, point, penetration }` with the normal pointing from a to b, penetration in pixels, and point the contact location in world pixels.
 */
export function collidePair(a, b) {
  const oa = bodyOutline(a); const ob = bodyOutline(b);
  if (a.kind === "circle" && b.kind === "circle") {
    const dx = b.position.x - a.position.x; const dy = b.position.y - a.position.y;
    const dist = Math.hypot(dx, dy); const pen = a.radius + b.radius - dist;
    if (pen <= 0) return null;
    const n = dist > 1e-9 ? { x: dx / dist, y: dy / dist } : { x: 1, y: 0 };
    return { a, b, normal: n, penetration: pen, point: { x: a.position.x + n.x * a.radius, y: a.position.y + n.y * a.radius } };
  }
  const va = a.kind === "circle" ? circleVertices(oa) : oa.vertices;
  const vb = b.kind === "circle" ? circleVertices(ob) : ob.vertices;
  const axes = [];
  const addAxes = (verts) => {
    for (let i = 0; i < verts.length; i += 1) {
      const p = verts[i]; const q = verts[(i + 1) % verts.length];
      const ex = q.x - p.x; const ey = q.y - p.y;
      const len = Math.hypot(ex, ey);
      if (len > 1e-9) axes.push({ x: -ey / len, y: ex / len });
    }
  };
  if (a.kind === "polygon") addAxes(oa.vertices);
  if (b.kind === "polygon") addAxes(ob.vertices);
  if (a.kind === "circle" && b.kind === "polygon") {
    let best = null; let bestD = Infinity;
    for (const v of ob.vertices) { const d = Math.hypot(v.x - a.position.x, v.y - a.position.y); if (d < bestD) { bestD = d; best = v; } }
    const len = Math.hypot(a.position.x - best.x, a.position.y - best.y) || 1;
    axes.push({ x: (a.position.x - best.x) / len, y: (a.position.y - best.y) / len });
  }
  if (b.kind === "circle" && a.kind === "polygon") {
    let best = null; let bestD = Infinity;
    for (const v of oa.vertices) { const d = Math.hypot(v.x - b.position.x, v.y - b.position.y); if (d < bestD) { bestD = d; best = v; } }
    const len = Math.hypot(b.position.x - best.x, b.position.y - best.y) || 1;
    axes.push({ x: (b.position.x - best.x) / len, y: (b.position.y - best.y) / len });
  }
  let minOverlap = Infinity; let bestAxis = null;
  for (const axis of axes) {
    const pa = project(va, axis.x, axis.y); const pb = project(vb, axis.x, axis.y);
    const overlap = Math.min(pa.max, pb.max) - Math.max(pa.min, pb.min);
    if (overlap <= 0) return null;
    if (overlap < minOverlap) { minOverlap = overlap; bestAxis = axis; }
  }
  // Orient the normal from a toward b.
  const dx = b.position.x - a.position.x; const dy = b.position.y - a.position.y;
  if (dx * bestAxis.x + dy * bestAxis.y < 0) bestAxis = { x: -bestAxis.x, y: -bestAxis.y };
  // Contact point: deepest vertex of b along -normal blended with deepest of a along +normal; midpoint of centers otherwise.
  const deepest = (verts, nx, ny) => {
    let best = verts[0]; let bestVal = -Infinity;
    for (const v of verts) { const val = v.x * nx + v.y * ny; if (val > bestVal) { bestVal = val; best = v; } }
    return best;
  };
  const pa = deepest(va, bestAxis.x, bestAxis.y);
  const pb = deepest(vb, -bestAxis.x, -bestAxis.y);
  return { a, b, normal: bestAxis, penetration: minOverlap, point: { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 } };
}

/** Alias of collidePair. */
export const contactBetween = collidePair;

function velocityAt(body, point) {
  const rx = point.x - body.position.x; const ry = point.y - body.position.y;
  return { x: body.velocity.x - body.angularVelocity * ry, y: body.velocity.y + body.angularVelocity * rx };
}

function solverImpulse(body, impulse, point) {
  if (body.sleeping) return;
  body.velocity.x += impulse.x * body.invMass;
  body.velocity.y += impulse.y * body.invMass;
  const rx = point.x - body.position.x; const ry = point.y - body.position.y;
  body.angularVelocity += (rx * impulse.y - ry * impulse.x) * body.invInertia;
}

function solveContact(contact, restitution) {
  const { a, b } = contact;
  const invA = a.sleeping ? 0 : a.invMass; const invB = b.sleeping ? 0 : b.invMass;
  const invIA = a.sleeping ? 0 : a.invInertia; const invIB = b.sleeping ? 0 : b.invInertia;
  const rva = velocityAt(a, contact.point); const rvb = velocityAt(b, contact.point);
  const rvx = rvb.x - rva.x; const rvy = rvb.y - rva.y;
  const velAlong = rvx * contact.normal.x + rvy * contact.normal.y;
  if (velAlong > 0) return;
  const ra = { x: contact.point.x - a.position.x, y: contact.point.y - a.position.y };
  const rb = { x: contact.point.x - b.position.x, y: contact.point.y - b.position.y };
  const crossA = ra.x * contact.normal.y - ra.y * contact.normal.x;
  const crossB = rb.x * contact.normal.y - rb.y * contact.normal.x;
  const effMass = invA + invB + crossA * crossA * invIA + crossB * crossB * invIB;
  if (effMass <= 0) return;
  const rest = velAlong < -60 ? restitution : 0;
  const j = -(1 + rest) * velAlong / effMass;
  const impulse = { x: j * contact.normal.x, y: j * contact.normal.y };
  solverImpulse(a, { x: -impulse.x, y: -impulse.y }, contact.point);
  solverImpulse(b, impulse, contact.point);
  // Friction from the material pair, clamped by Coulomb's law against the normal impulse.
  const pair = materialPair(a.material, b.material);
  const tx = -contact.normal.y; const ty = contact.normal.x;
  const rv2x = velocityAt(b, contact.point).x - velocityAt(a, contact.point).x;
  const rv2y = velocityAt(b, contact.point).y - velocityAt(a, contact.point).y;
  const velTangent = rv2x * tx + rv2y * ty;
  const crossAt = ra.x * ty - ra.y * tx; const crossBt = rb.x * ty - rb.y * tx;
  const effTan = invA + invB + crossAt * crossAt * invIA + crossBt * crossBt * invIB;
  if (effTan <= 0) return;
  let jt = -velTangent / effTan;
  const maxFriction = Math.abs(j) * pair.friction;
  jt = Math.max(-maxFriction, Math.min(maxFriction, jt));
  const fImpulse = { x: jt * tx, y: jt * ty };
  solverImpulse(a, { x: -fImpulse.x, y: -fImpulse.y }, contact.point);
  solverImpulse(b, fImpulse, contact.point);
}

function positionalCorrection(contact) {
  const { a, b } = contact;
  const invA = a.sleeping ? 0 : a.invMass; const invB = b.sleeping ? 0 : b.invMass;
  const total = invA + invB;
  if (total <= 0) return;
  const percent = 0.8; const slop = 0.01;
  const correction = Math.max(contact.penetration - slop, 0) * percent / total;
  a.position.x -= contact.normal.x * correction * invA;
  a.position.y -= contact.normal.y * correction * invA;
  b.position.x += contact.normal.x * correction * invB;
  b.position.y += contact.normal.y * correction * invB;
}

function collideWalls(world, body, dt) {
  const r = bodyRadius(body);
  const friction = 0.4; const restitution = 0.2;
  void dt;
  // Floor: friction 0.4, restitution 0.2.
  if (body.position.y + r > world.height) {
    body.position.y = world.height - r;
    if (body.velocity.y > 0) {
      const rest = body.velocity.y > 30 ? restitution : 0;
      body.velocity.y = -body.velocity.y * rest;
      body.velocity.x *= (1 - friction * 0.25);
      body.angularVelocity *= (1 - friction * 0.5);
    }
    body.onFloor = true;
  } else body.onFloor = false;
  if (body.position.y - r < 0) { body.position.y = r; if (body.velocity.y < 0) body.velocity.y = -body.velocity.y * restitution; }
  if (body.position.x - r < 0) { body.position.x = r; if (body.velocity.x < 0) body.velocity.x = -body.velocity.x * restitution; }
  if (body.position.x + r > world.width) { body.position.x = world.width - r; if (body.velocity.x > 0) body.velocity.x = -body.velocity.x * restitution; }
}

/**
 * Advance every rigid body by one step of dt seconds: gravity and damping integration, a rebuilt spatial hash, SAT contacts solved in body-id order, floor and wall contact, and sleeping for bodies that stay nearly still.
 */
export function stepRigidBodies(world, dt) {
  const held = world.grab && "velocity" in world.grab.target ? world.grab.target : null;
  const gravityY = world.settings.gravityY ?? 900;
  const damping = world.settings.damping ?? 0.99;
  const dampFactor = Math.max(0, Math.min(1, damping));
  for (const body of world.bodies) {
    if (body.sleeping && body !== held) continue;
    body.velocity.y += gravityY * dt;
    body.velocity.x *= dampFactor; body.velocity.y *= dampFactor;
    body.angularVelocity *= dampFactor;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
  }
  const pairs = candidatePairs(world);
  const contacts = [];
  for (const [a, b] of pairs) {
    if ((a.sleeping && b.sleeping)) continue;
    const contact = collidePair(a, b);
    if (contact) {
      const relSpeed = Math.hypot(b.velocity.x - a.velocity.x, b.velocity.y - a.velocity.y);
      if (a.sleeping && !b.sleeping && relSpeed > 120) wakeBody(a);
      if (b.sleeping && !a.sleeping && relSpeed > 120) wakeBody(b);
      contacts.push(contact);
    }
  }
  for (let iteration = 0; iteration < 3; iteration += 1) {
    for (const contact of contacts) {
      const pair = materialPair(contact.a.material, contact.b.material);
      solveContact(contact, pair.restitution);
      if (iteration === 0) positionalCorrection(contact);
    }
  }
  for (const body of world.bodies) collideWalls(world, body, dt);
  const inContact = new Set();
  for (const c of contacts) { inContact.add(c.a); inContact.add(c.b); }
  // Sleeping: nearly still bodies (never the held one) sleep after a short still period.
  for (const body of world.bodies) {
    if (body === held) { body.sleeping = false; body.sleepTimer = 0; continue; }
    // Displacement-based stillness: a supported body whose center stays within a few pixels
    // over the window sleeps even if solver jitter keeps its instantaneous speed up.
    if (body.onFloor || inContact.has(body)) {
      if (!body.sleepTimer) { body.sleepX = body.position.x; body.sleepY = body.position.y; }
      body.sleepTimer = (body.sleepTimer || 0) + dt;
      const drift = Math.hypot(body.position.x - body.sleepX, body.position.y - body.sleepY);
      if (drift > 10) { body.sleepTimer = 0; body.sleepX = body.position.x; body.sleepY = body.position.y; }
      else if (body.sleepTimer > 0.4) { body.sleeping = true; body.velocity.x = 0; body.velocity.y = 0; body.angularVelocity = 0; }
    } else body.sleepTimer = 0;
  }
}

/** The one body step under its former name; it delegates to the rigid step so there is a single integration and collision path. */
export function stepFallingBodies(world, dt) { stepRigidBodies(world, dt); }
