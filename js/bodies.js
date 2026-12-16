// Rigid circle and convex polygon bodies, their materials, collision solving and sleeping.
import {
  buildSpatialHash,
  candidatePairs,
  contactBetween,
  pointInBody,
  worldVertices,
} from "./collision.js";

/** Return the materials a body may name, keyed by name. Each entry carries display color, friction and restitution. */
export const MATERIALS = {
  default: { color: "#f8fafc", friction: 0.5, restitution: 0.3 },
  wood: { color: "#c9834a", friction: 0.6, restitution: 0.2 },
  rubber: { color: "#ef4444", friction: 0.9, restitution: 0.6 },
  steel: { color: "#818cf8", friction: 0.3, restitution: 0.15 },
  stone: { color: "#a3e635", friction: 0.7, restitution: 0.1 },
};

/** Return the floor and wall contact friction. */
export const FLOOR_FRICTION = 0.4;

/** Return the floor and wall contact restitution. */
export const FLOOR_RESTITUTION = 0.2;

/** Return the number of solver passes over the contact list in one substep. */
export const SOLVER_ITERATIONS = 8;

/** Return the normal speed below which a resting body sleeps after enough substeps. */
export const SLEEP_SPEED = 4;

/** Return the angular speed below which a resting body sleeps after enough substeps. */
export const SLEEP_ANGULAR_SPEED = 0.05;

/** Return the number of calm substeps before a body sleeps. */
export const SLEEP_SUBSTEPS = 30;

/** Return the speed above which an awake body wakes a sleeping body on contact. */
export const WAKE_SPEED = 20;

/** Return the contact friction and restitution for a pair of material names. Throws on an unknown material. */
export function materialPair(first, second) {
  const a = MATERIALS[first];
  const b = MATERIALS[second];
  if (a === undefined) throw new Error(`unknown material: ${first}`);
  if (b === undefined) throw new Error(`unknown material: ${second}`);
  return {
    friction: Math.sqrt(a.friction * b.friction),
    restitution: (a.restitution + b.restitution) / 2,
  };
}

function recomputeInertia(body) {
  if (body.kind === "circle") {
    body.mass = Math.PI * body.radius * body.radius * body.density;
    body.inertia = 0.5 * body.mass * body.radius * body.radius;
  } else if (body.kind === "polygon") {
    let areaTwice = 0;
    let inertiaTwice = 0;
    for (let index = 0; index < body.vertices.length; index += 1) {
      const a = body.vertices[index];
      const b = body.vertices[(index + 1) % body.vertices.length];
      const cross = Math.abs(a.x * b.y - a.y * b.x);
      areaTwice += cross;
      inertiaTwice += cross * (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y);
    }
    body.mass = 0.5 * areaTwice * body.density;
    body.inertia = (body.density * inertiaTwice) / 12;
  } else {
    throw new Error(`no mass formula for body kind ${body.kind}`);
  }
  if (!(body.mass > 0) || !(body.inertia > 0)) throw new Error("body mass and inertia must be positive");
  body.invMass = 1 / body.mass;
  body.invInertia = 1 / body.inertia;
}

/** Recompute a body's mass, inertia and inverse masses from its shape and density. */
export function recomputeBodyMass(body) {
  recomputeInertia(body);
  return body;
}

function addBody(world, body) {
  recomputeInertia(body);
  world.bodies.push(body);
  return body;
}

/** Append one rigid circle with zero velocity, a fresh world id and an awake state to the world and return it. Density and material default to 1 and "default"; an invalid shape or unknown material throws. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(radius > 0)) throw new Error("circle radius must be positive");
  if (!(density > 0)) throw new Error("body density must be positive");
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const body = {
    id: world.nextId++,
    kind: "circle",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    radius,
    density,
    material,
    sleeping: false,
    sleepTicks: 0,
  };
  return addBody(world, body);
}

/** Append one regular convex polygon with a fresh world id and an awake state to the world and return it. `radius` is the circumradius, `sides` is at least 3, and density and material default to 1 and "default"; an invalid shape or unknown material throws. */
export function makePolygon(world, position, radius, sides = 4, density = 1, material = "default") {
  if (!(radius > 0)) throw new Error("polygon radius must be positive");
  if (!Number.isInteger(sides) || sides < 3) throw new Error("polygon needs at least three integer sides");
  if (!(density > 0)) throw new Error("body density must be positive");
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const vertices = [];
  const start = Math.PI / sides;
  for (let index = 0; index < sides; index += 1) {
    const angle = start + (index * Math.PI * 2) / sides;
    vertices.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
  }
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    radius,
    vertices,
    density,
    material,
    sleeping: false,
    sleepTicks: 0,
  };
  return addBody(world, body);
}

/** Return a body's collision outline in world space: `{ kind: "circle", center, radius }` or `{ kind: "polygon", vertices }`. Throws on a body kind it does not know. */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    return { kind: "polygon", vertices: worldVertices(body) };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Wake a body so it integrates again and restart its sleep countdown. */
export function wakeBody(body) {
  body.sleeping = false;
  body.sleepTicks = 0;
}

function bodySpeedSquared(body) {
  return body.velocity.x * body.velocity.x + body.velocity.y * body.velocity.y;
}

function boundaryContacts(body, world, contacts) {
  if (body.kind === "circle") {
    const floorPenetration = body.position.y + body.radius - world.height;
    if (floorPenetration > 0) {
      contacts.push({
        a: body,
        b: null,
        normal: { x: 0, y: 1 },
        penetration: floorPenetration,
        points: [{ x: body.position.x, y: world.height }],
        friction: FLOOR_FRICTION,
        restitution: FLOOR_RESTITUTION,
      });
    }
    const leftPenetration = body.radius - body.position.x;
    if (leftPenetration > 0) {
      contacts.push({
        a: body,
        b: null,
        normal: { x: -1, y: 0 },
        penetration: leftPenetration,
        points: [{ x: 0, y: body.position.y }],
        friction: FLOOR_FRICTION,
        restitution: FLOOR_RESTITUTION,
      });
    }
    const rightPenetration = body.position.x + body.radius - world.width;
    if (rightPenetration > 0) {
      contacts.push({
        a: body,
        b: null,
        normal: { x: 1, y: 0 },
        penetration: rightPenetration,
        points: [{ x: world.width, y: body.position.y }],
        friction: FLOOR_FRICTION,
        restitution: FLOOR_RESTITUTION,
      });
    }
    return;
  }
  const vertices = worldVertices(body);
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const vertex of vertices) {
    if (vertex.y > maxY) maxY = vertex.y;
    if (vertex.x < minX) minX = vertex.x;
    if (vertex.x > maxX) maxX = vertex.x;
  }
  const floorPenetration = maxY - world.height;
  if (floorPenetration > 0) {
    const points = vertices.filter((vertex) => vertex.y >= maxY - 0.75).map((vertex) => ({ x: vertex.x, y: vertex.y }));
    contacts.push({
      a: body,
      b: null,
      normal: { x: 0, y: 1 },
      penetration: floorPenetration,
      points,
      friction: FLOOR_FRICTION,
      restitution: FLOOR_RESTITUTION,
    });
  }
  const leftPenetration = -minX;
  if (leftPenetration > 0) {
    const points = vertices.filter((vertex) => vertex.x <= minX + 0.75).map((vertex) => ({ x: vertex.x, y: vertex.y }));
    contacts.push({
      a: body,
      b: null,
      normal: { x: -1, y: 0 },
      penetration: leftPenetration,
      points,
      friction: FLOOR_FRICTION,
      restitution: FLOOR_RESTITUTION,
    });
  }
  const rightPenetration = maxX - world.width;
  if (rightPenetration > 0) {
    const points = vertices.filter((vertex) => vertex.x >= maxX - 0.75).map((vertex) => ({ x: vertex.x, y: vertex.y }));
    contacts.push({
      a: body,
      b: null,
      normal: { x: 1, y: 0 },
      penetration: rightPenetration,
      points,
      friction: FLOOR_FRICTION,
      restitution: FLOOR_RESTITUTION,
    });
  }
}

function inverseMass(body) {
  return body === null || body.sleeping ? 0 : body.invMass;
}

function inverseInertia(body) {
  return body === null || body.sleeping ? 0 : body.invInertia;
}

function relativeVelocity(contact, point, bodyA, bodyB) {
  const rAx = point.x - bodyA.position.x;
  const rAy = point.y - bodyA.position.y;
  const velocityAx = bodyA.velocity.x - bodyA.angularVelocity * rAy;
  const velocityAy = bodyA.velocity.y + bodyA.angularVelocity * rAx;
  if (bodyB === null) return { x: -velocityAx, y: -velocityAy };
  const rBx = point.x - bodyB.position.x;
  const rBy = point.y - bodyB.position.y;
  const velocityBx = bodyB.velocity.x - bodyB.angularVelocity * rBy;
  const velocityBy = bodyB.velocity.y + bodyB.angularVelocity * rBx;
  return { x: velocityBx - velocityAx, y: velocityBy - velocityAy };
}

function solveContacts(contacts, iterations) {
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (const contact of contacts) {
      const { a, b, normal, friction } = contact;
      const invMassA = inverseMass(a);
      const invMassB = inverseMass(b);
      const invInertiaA = inverseInertia(a);
      const invInertiaB = inverseInertia(b);
      if (invMassA === 0 && invMassB === 0) continue;
      for (let index = 0; index < contact.points.length; index += 1) {
        const point = contact.points[index];
        const state = contact.states[index];
        const rAx = point.x - a.position.x;
        const rAy = point.y - a.position.y;
        const rBx = b === null ? 0 : point.x - b.position.x;
        const rBy = b === null ? 0 : point.y - b.position.y;
        const relative = relativeVelocity(contact, point, a, b);
        const rnA = rAx * normal.y - rAy * normal.x;
        const rnB = rBx * normal.y - rBy * normal.x;
        const normalDenominator = invMassA + invMassB + rnA * rnA * invInertiaA + rnB * rnB * invInertiaB;
        if (normalDenominator > 0) {
          const velocityAlongNormal = relative.x * normal.x + relative.y * normal.y;
          const normalImpulse = -(velocityAlongNormal - state.restitutionTarget) / normalDenominator;
          const previous = state.normalImpulse;
          state.normalImpulse = Math.max(previous + normalImpulse, 0);
          const delta = state.normalImpulse - previous;
          if (delta !== 0) {
            const impulseX = normal.x * delta;
            const impulseY = normal.y * delta;
            a.velocity.x -= impulseX * invMassA;
            a.velocity.y -= impulseY * invMassA;
            a.angularVelocity -= (rAx * impulseY - rAy * impulseX) * invInertiaA;
            if (b !== null) {
              b.velocity.x += impulseX * invMassB;
              b.velocity.y += impulseY * invMassB;
              b.angularVelocity += (rBx * impulseY - rBy * impulseX) * invInertiaB;
            }
          }
        }
        const tangentCandidateX = relative.x - normal.x * (relative.x * normal.x + relative.y * normal.y);
        const tangentCandidateY = relative.y - normal.y * (relative.x * normal.x + relative.y * normal.y);
        const tangentLength = Math.hypot(tangentCandidateX, tangentCandidateY);
        if (tangentLength > 1e-6) {
          const tangentX = tangentCandidateX / tangentLength;
          const tangentY = tangentCandidateY / tangentLength;
          const rtA = rAx * tangentY - rAy * tangentX;
          const rtB = rBx * tangentY - rBy * tangentX;
          const tangentDenominator = invMassA + invMassB + rtA * rtA * invInertiaA + rtB * rtB * invInertiaB;
          if (tangentDenominator > 0) {
            const velocityAlongTangent = relative.x * tangentX + relative.y * tangentY;
            const tangentImpulse = -velocityAlongTangent / tangentDenominator;
            const maxFriction = friction * state.normalImpulse;
            const previous = state.tangentImpulse;
            state.tangentImpulse = Math.max(-maxFriction, Math.min(maxFriction, previous + tangentImpulse));
            const delta = state.tangentImpulse - previous;
            if (delta !== 0) {
              const impulseX = tangentX * delta;
              const impulseY = tangentY * delta;
              a.velocity.x -= impulseX * invMassA;
              a.velocity.y -= impulseY * invMassA;
              a.angularVelocity -= (rAx * impulseY - rAy * impulseX) * invInertiaA;
              if (b !== null) {
                b.velocity.x += impulseX * invMassB;
                b.velocity.y += impulseY * invMassB;
                b.angularVelocity += (rBx * impulseY - rBy * impulseX) * invInertiaB;
              }
            }
          }
        }
      }
    }
  }
}

function prepareContact(contact) {
  const { a, b, normal } = contact;
  const states = [];
  for (const point of contact.points) {
    const relative = relativeVelocity(contact, point, a, b);
    const velocityAlongNormal = relative.x * normal.x + relative.y * normal.y;
    const restitutionTarget = velocityAlongNormal < -60 ? -contact.restitution * velocityAlongNormal : 0;
    states.push({ normalImpulse: 0, tangentImpulse: 0, restitutionTarget });
  }
  contact.states = states;
}

function positionalCorrection(contacts) {
  const slop = 0.01;
  const percent = 1;
  for (const contact of contacts) {
    if (contact.penetration <= slop) continue;
    const { a, b, normal } = contact;
    const invMassA = inverseMass(a);
    const invMassB = inverseMass(b);
    const totalInverseMass = invMassA + invMassB;
    if (totalInverseMass === 0) continue;
    const correction = ((contact.penetration - slop) * percent) / totalInverseMass;
    a.position.x -= normal.x * correction * invMassA;
    a.position.y -= normal.y * correction * invMassA;
    if (b !== null) {
      b.position.x += normal.x * correction * invMassB;
      b.position.y += normal.y * correction * invMassB;
    }
  }
}

function contactOrder(left, right) {
  if (left.a.id !== right.a.id) return left.a.id - right.a.id;
  const leftId = left.b === null ? -1 : left.b.id;
  const rightId = right.b === null ? -1 : right.b.id;
  return leftId - rightId;
}

function integrateBodies(world, dt) {
  const { settings } = world;
  let anyAwake = false;
  for (const body of world.bodies) {
    if (body.sleeping) continue;
    anyAwake = true;
    body.velocity.x *= settings.damping;
    body.velocity.y *= settings.damping;
    body.velocity.y += settings.gravityY * dt;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
  }
  return anyAwake;
}

/** Advance every rigid body one substep under gravity and damping, resolve contacts and update sleeping. */
export function stepRigidBodies(world, dt) {
  if (!integrateBodies(world, dt)) return;
  let maxRadius = 0;
  for (const body of world.bodies) {
    if (body.radius > maxRadius) maxRadius = body.radius;
  }
  const hash = buildSpatialHash(world.bodies, Math.max(8, maxRadius * 2));
  const pairs = candidatePairs(hash);
  const contacts = [];
  for (const [a, b] of pairs) {
    if (a.sleeping && b.sleeping) continue;
    const manifold = contactBetween(a, b);
    if (manifold === null) continue;
    if (a.sleeping && bodySpeedSquared(b) > WAKE_SPEED * WAKE_SPEED) wakeBody(a);
    if (b.sleeping && bodySpeedSquared(a) > WAKE_SPEED * WAKE_SPEED) wakeBody(b);
    const material = materialPair(a.material, b.material);
    manifold.friction = material.friction;
    manifold.restitution = material.restitution;
    contacts.push(manifold);
  }
  for (const body of world.bodies) {
    if (!body.sleeping) boundaryContacts(body, world, contacts);
  }
  contacts.sort(contactOrder);
  for (const contact of contacts) prepareContact(contact);
  solveContacts(contacts, SOLVER_ITERATIONS);
  positionalCorrection(contacts);

  const grabbedBody = world.grab !== null && "velocity" in world.grab.target ? world.grab.target : null;
  for (const body of world.bodies) {
    if (body === grabbedBody) {
      body.sleeping = false;
      body.sleepTicks = 0;
      continue;
    }
    if (body.sleeping) continue;
    const speedSquared = bodySpeedSquared(body);
    const angularSquared = body.angularVelocity * body.angularVelocity;
    if (speedSquared < SLEEP_SPEED * SLEEP_SPEED && angularSquared < SLEEP_ANGULAR_SPEED * SLEEP_ANGULAR_SPEED) {
      body.sleepTicks += 1;
      if (body.sleepTicks >= SLEEP_SUBSTEPS) {
        body.sleeping = true;
        body.velocity.x = 0;
        body.velocity.y = 0;
        body.angularVelocity = 0;
      }
    } else {
      body.sleepTicks = 0;
    }
  }
}

/** Return whether a point lies inside a body's collision outline. */
export function bodyContainsPoint(body, point) {
  return pointInBody(body, point);
}

/** Move any body outside the current world bounds back inside, waking it when it moved, and return how many bodies moved. */
export function keepBodiesInWorld(world) {
  let moved = 0;
  for (const body of world.bodies) {
    let minX;
    let maxX;
    let minY;
    let maxY;
    if (body.kind === "circle") {
      minX = body.position.x - body.radius;
      maxX = body.position.x + body.radius;
      minY = body.position.y - body.radius;
      maxY = body.position.y + body.radius;
    } else {
      const vertices = worldVertices(body);
      minX = Infinity;
      maxX = -Infinity;
      minY = Infinity;
      maxY = -Infinity;
      for (const vertex of vertices) {
        if (vertex.x < minX) minX = vertex.x;
        if (vertex.x > maxX) maxX = vertex.x;
        if (vertex.y < minY) minY = vertex.y;
        if (vertex.y > maxY) maxY = vertex.y;
      }
    }
    let shiftX = 0;
    let shiftY = 0;
    if (maxX - minX >= world.width) shiftX = world.width / 2 - (minX + maxX) / 2;
    else if (minX < 0) shiftX = -minX;
    else if (maxX > world.width) shiftX = world.width - maxX;
    if (maxY - minY >= world.height) shiftY = world.height / 2 - (minY + maxY) / 2;
    else if (minY < 0) shiftY = -minY;
    else if (maxY > world.height) shiftY = world.height - maxY;
    if (shiftX !== 0 || shiftY !== 0) {
      body.position.x += shiftX;
      body.position.y += shiftY;
      wakeBody(body);
      moved += 1;
    }
  }
  return moved;
}
