// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, pointer hit tests and display colors.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { outlineContains, nearestGrabbable } from "./js/interaction.js";
import { KIND_COLORS } from "./js/render.js";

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

const circleOutline = { kind: "circle", center: { x: 0, y: 0 }, radius: 10 };
if (!outlineContains(circleOutline, { x: 6, y: 0 })) throw new Error("circle outline does not contain an inside point");
if (outlineContains(circleOutline, { x: 11, y: 0 })) throw new Error("circle outline contains an outside point");
const square = {
  kind: "polygon",
  points: [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ],
};
if (!outlineContains(square, { x: 5, y: 5 })) throw new Error("polygon outline does not contain an inside point");
if (outlineContains(square, { x: 15, y: 5 })) throw new Error("polygon outline contains an outside point");

const hitScene = {
  particles: [
    { id: 1, position: { x: 0, y: 0 }, pinned: true },
    { id: 2, position: { x: 10, y: 0 }, pinned: false },
    { id: 3, position: { x: 20, y: 0 }, pinned: false },
  ],
  bodies: [{ id: 4, kind: "circle", position: { x: 0, y: 0 }, radius: 50 }],
};
const nearest = nearestGrabbable(hitScene, { x: 12, y: 0 });
if (nearest === null || nearest.id !== 2) {
  throw new Error("nearestGrabbable did not prefer the nearest unpinned particle within its radius");
}
const bodyScene = {
  particles: [{ id: 1, position: { x: 0, y: 0 }, pinned: false }],
  bodies: [{ id: 4, kind: "circle", position: { x: 100, y: 100 }, radius: 20 }],
};
const insideBody = nearestGrabbable(bodyScene, { x: 105, y: 100 });
if (insideBody === null || insideBody.id !== 4) throw new Error("nearestGrabbable did not find a body inside its outline");
if (nearestGrabbable(bodyScene, { x: 200, y: 200 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");
if (nearestGrabbable(bodyScene, { x: 24, y: 0 })?.id !== 1) throw new Error("nearestGrabbable missed a particle at the 24 pixel radius");
if (nearestGrabbable(bodyScene, { x: 25, y: 0 }) !== null) throw new Error("nearestGrabbable grabbed a particle outside the 24 pixel radius");

const dragWorld = createWorld(SEED, 960, 540);
const draggedBody = dragWorld.bodies[0];
draggedBody.sleeping = true;
const startX = draggedBody.position.x;
const grabPoint = { x: startX + 200, y: draggedBody.position.y };
recordEvent(dragWorld, { type: "grab", targetId: draggedBody.id, point: grabPoint });
if (dragWorld.grab === null || dragWorld.grab.target !== draggedBody) {
  throw new Error("grab event did not target the body by id");
}
if (dragWorld.grab.point.x !== grabPoint.x || dragWorld.grab.point.y !== grabPoint.y) {
  throw new Error("grab event did not keep the grab point");
}
stepWorld(dragWorld);
if (draggedBody.sleeping) throw new Error("grab event did not wake the body");
if (!(draggedBody.position.x > startX)) throw new Error("grab pull did not move the body toward the point");
if (!(draggedBody.position.x < grabPoint.x)) throw new Error("grab pull placed the body on the point");
const movedPoint = { x: startX + 260, y: draggedBody.position.y };
recordEvent(dragWorld, { type: "move", point: movedPoint });
if (dragWorld.grab === null || dragWorld.grab.point.x !== movedPoint.x || dragWorld.grab.point.y !== movedPoint.y) {
  throw new Error("move event did not update the grab point");
}
recordEvent(dragWorld, { type: "release" });
if (dragWorld.grab !== null) throw new Error("release event did not clear the grab");
const recordedTypes = dragWorld.recordedEvents.map((event) => event.type);
if (recordedTypes.join(",") !== "grab,move,release") throw new Error("drag events were not recorded in order");
let missingTargetThrew = false;
try {
  applyEvent(dragWorld, { tick: dragWorld.tick, type: "grab", targetId: 99999, point: { x: 0, y: 0 } });
} catch (error) {
  missingTargetThrew = error.message.startsWith("no target with id");
}
if (!missingTargetThrew) throw new Error("a grab event with an unknown target id did not throw");
for (const type of ["move", "release"]) {
  let inactiveThrew = false;
  try {
    applyEvent(dragWorld, { tick: dragWorld.tick, type, point: { x: 0, y: 0 } });
  } catch (error) {
    inactiveThrew = error.message.includes("without an active grab");
  }
  if (!inactiveThrew) throw new Error(`${type} event without an active grab did not throw`);
}

const styleSource = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const backgroundMatch = styleSource.match(/body\s*\{[^}]*\bbackground:\s*(#[0-9a-fA-F]{6})/);
if (backgroundMatch === null) throw new Error("the page background color is missing from style.css");
for (const kind of ["pinnedParticle", "freeParticle", "constraint"]) {
  if (!(kind in KIND_COLORS)) throw new Error(`missing kind color for ${kind}`);
}
const palette = [
  ["background", backgroundMatch[1].toLowerCase()],
  ...Object.entries(KIND_COLORS).map(([name, color]) => [`kind ${name}`, color.toLowerCase()]),
  ...Object.entries(MATERIALS).map(([name, material]) => [`material ${name}`, material.color.toLowerCase()]),
];
const seenColors = new Map();
for (const [name, color] of palette) {
  if (seenColors.has(color)) throw new Error(`${name} shares color ${color} with ${seenColors.get(color)}`);
  seenColors.set(color, name);
}
console.log("ok");
