// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
// Event types are `pin`, `unpin`, `grab`, `move`, `release`, `add-body`, `add-cloth` and `erase`.
import { makeClothPatch, pinParticle, unpinParticle } from "./cloth.js";
import { makeFallingCircle, wakeBody } from "./bodies.js";

function pointFrom(value, label) {
  if (value === null || typeof value !== "object" || !Number.isFinite(value.x) || !Number.isFinite(value.y)) {
    throw new Error(`${label} needs finite x and y`);
  }
  return { x: value.x, y: value.y };
}

function findParticle(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle === undefined) throw new Error(`no particle with id ${id}`);
  return particle;
}

function findTarget(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle !== undefined) return { container: "particles", item: particle };
  const body = world.bodies.find((candidate) => candidate.id === id);
  if (body !== undefined) return { container: "bodies", item: body };
  throw new Error(`no particle or body with id ${id}`);
}

/** Stamp an input event with the current tick, append it to `world.recordedEvents`, apply it and return it. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

/** Apply one recorded event to the world. Throws on an unknown event type, missing target or malformed field. */
export function applyEvent(world, event) {
  switch (event.type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    case "grab": {
      const target = findTarget(world, event.targetId).item;
      if ("velocity" in target) wakeBody(target);
      world.grab = { target, point: pointFrom(event.point, "grab event") };
      return;
    }
    case "move": {
      if (world.grab === null) throw new Error("move event without an active grab");
      world.grab.point = pointFrom(event.point, "move event");
      return;
    }
    case "release": {
      if (world.grab === null) throw new Error("release event without an active grab");
      world.grab = null;
      return;
    }
    case "add-body":
      makeFallingCircle(
        world,
        pointFrom(event.position, "add-body event"),
        event.radius,
        event.density,
        event.material,
      );
      return;
    case "add-cloth":
      if (!Number.isInteger(event.columns) || !Number.isInteger(event.rows) || !(event.spacing > 0)) {
        throw new Error("add-cloth event needs integer columns and rows and a positive spacing");
      }
      makeClothPatch(world, pointFrom(event.origin, "add-cloth event"), event.columns, event.rows, event.spacing);
      return;
    case "erase": {
      const found = findTarget(world, event.targetId);
      if (found.container === "particles") {
        world.particles = world.particles.filter((particle) => particle !== found.item);
        world.constraints = world.constraints.filter(
          (constraint) => constraint.a !== found.item && constraint.b !== found.item,
        );
      } else {
        world.bodies = world.bodies.filter((body) => body !== found.item);
      }
      if (world.grab !== null && world.grab.target === found.item) world.grab = null;
      for (const body of world.bodies) wakeBody(body);
      return;
    }
    default:
      throw new Error(`unknown event type: ${event.type}`);
  }
}
