// Deterministic replay of a seeded preset plus recorded input events.
import { createWorld, stepWorld } from "./world.js";
import { applyEvent } from "./events.js";

function cloneEvent(event) {
  return JSON.parse(JSON.stringify(event));
}

/** Return a replay record `{ seed, preset, events }` copied from a freshly rebuilt run and its preset id. */
export function createReplayRecord(world, preset) {
  return {
    seed: world.seed,
    preset,
    events: world.recordedEvents.map(cloneEvent),
  };
}

/**
 * Rebuild the world from a replay record's seed and preset and advance it to `targetTick`, applying
 * each recorded event through `applyEvent` before the step of its tick. `width` and `height` set
 * the world bounds. Throws on a malformed record or out-of-order events.
 */
export function replayWorld(record, targetTick, width = 960, height = 540) {
  if (record === null || typeof record !== "object") throw new Error("replay record must be an object");
  if (!Number.isInteger(targetTick) || targetTick < 0) throw new Error("replay target tick must be a non-negative integer");
  if (!Array.isArray(record.events)) throw new Error("replay record events must be an array");
  let previousTick = -1;
  for (const event of record.events) {
    if (event === null || typeof event !== "object" || !Number.isInteger(event.tick) || event.tick < previousTick) {
      throw new Error("replay events must carry non-decreasing integer ticks");
    }
    previousTick = event.tick;
  }
  const world = createWorld(record.seed, width, height, record.preset);
  let eventIndex = 0;
  for (let tick = 0; tick < targetTick; tick += 1) {
    while (eventIndex < record.events.length && record.events[eventIndex].tick === tick) {
      applyEvent(world, cloneEvent(record.events[eventIndex]));
      eventIndex += 1;
    }
    stepWorld(world);
  }
  return world;
}
