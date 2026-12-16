// Named localStorage save slots and JSON export and import for scenario snapshots.
import { deserializeWorld, serializeWorld } from "./world.js";

/** Return the localStorage key that holds the named scenario save slots. */
export const STORAGE_KEY = "toy-physics.saves.v1";

function readSlots(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return {};
  let slots;
  try {
    slots = JSON.parse(raw);
  } catch (error) {
    throw new Error(`saved scenarios are not valid JSON: ${error.message}`);
  }
  if (slots === null || typeof slots !== "object" || Array.isArray(slots)) {
    throw new Error("saved scenarios must be stored as an object of named slots");
  }
  return slots;
}

/** Return the saved scenario names in storage order. Throws when stored slot data is malformed. */
export function listSaveSlots(storage) {
  return Object.keys(readSlots(storage));
}

/** Store the active world under a user-chosen name in localStorage and return the stored name. Throws on a blank name or storage error. */
export function saveNamedScenario(storage, name, world) {
  if (typeof name !== "string" || name.trim().length === 0) throw new Error("a save slot name is required");
  const trimmed = name.trim();
  const slots = readSlots(storage);
  slots[trimmed] = serializeWorld(world);
  storage.setItem(STORAGE_KEY, JSON.stringify(slots));
  return trimmed;
}

/** Load and rebuild the world stored under a name in localStorage. Throws when the name is missing or the slot data is invalid. */
export function loadNamedScenario(storage, name) {
  const slots = readSlots(storage);
  if (typeof name !== "string" || !(name in slots)) throw new Error(`no saved scenario named ${name}`);
  return deserializeWorld(slots[name]);
}

/** Return the active world serialized as pretty JSON text for download. */
export function exportScenarioJson(world) {
  return JSON.stringify(serializeWorld(world), null, 2);
}

/** Parse JSON scenario text and rebuild the world. Throws a loud error on bad JSON, shape or version. */
export function importScenarioJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`scenario import failed: ${error.message}`);
  }
  return deserializeWorld(data);
}
