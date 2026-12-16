// Headless deterministic check for the opening world state, ids, outlines, the grab pull and recorded events.
import { readFileSync } from "node:fs";
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { bodyOutline, MATERIALS } from "./js/bodies.js";
import { recordEvent, applyEvent } from "./js/events.js";
import { nearestGrabbable, outlineContains } from "./js/interaction.js";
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

const lookupWorld = {
  particles: [
    { id: 1, position: { x: 100, y: 100 }, pinned: true },
    { id: 2, position: { x: 110, y: 100 }, pinned: false },
    { id: 3, position: { x: 0, y: 0 }, pinned: false },
  ],
  bodies: [
    { id: 4, kind: "circle", position: { x: 105, y: 100 }, radius: 30, material: "default" },
    { id: 5, kind: "circle", position: { x: 300, y: 300 }, radius: 20, material: "default" },
  ],
};
if (nearestGrabbable(lookupWorld, { x: 110, y: 100 })?.id !== 2) throw new Error("nearestGrabbable did not prefer a free particle inside its radius");
if (nearestGrabbable(lookupWorld, { x: 80, y: 100 })?.id !== 4) throw new Error("nearestGrabbable did not skip the pinned particle for the containing body");
if (nearestGrabbable(lookupWorld, { x: 310, y: 300 })?.id !== 5) throw new Error("nearestGrabbable did not find a body inside its outline");
if (nearestGrabbable(lookupWorld, { x: 500, y: 500 }) !== null) throw new Error("nearestGrabbable did not return null on empty space");

const square = { kind: "polygon", points: [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }] };
if (!outlineContains(square, { x: 20, y: 20 })) throw new Error("outlineContains missed a point inside a polygon outline");
if (outlineContains(square, { x: 50, y: 20 })) throw new Error("outlineContains accepted a point outside a polygon outline");
const circleOutline = { kind: "circle", center: { x: 10, y: 10 }, radius: 5 };
if (!outlineContains(circleOutline, { x: 13, y: 10 }) || outlineContains(circleOutline, { x: 20, y: 10 })) throw new Error("outlineContains is wrong for a circle outline");

const dragged = createWorld(SEED, 960, 540);
const draggedBody = dragged.bodies[0];
const startX = draggedBody.position.x;
draggedBody.sleeping = true;
const grabPoint = { x: startX + 200, y: draggedBody.position.y };
recordEvent(dragged, { type: "grab", targetId: draggedBody.id, point: grabPoint });
if (dragged.grab?.target !== draggedBody) throw new Error("grab event did not set the grabbed body");
stepWorld(dragged);
if (draggedBody.sleeping) throw new Error("grab event left its body sleeping after one tick");
if (!(draggedBody.position.x > startX)) throw new Error("grabbed body did not move toward the grab point after one tick");
if (draggedBody.position.x === grabPoint.x) throw new Error("grabbed body was placed on the grab point");
const movePoint = { x: startX + 100, y: draggedBody.position.y + 50 };
recordEvent(dragged, { type: "move", point: movePoint });
if (dragged.grab.point.x !== movePoint.x || dragged.grab.point.y !== movePoint.y) throw new Error("move event did not update the grab point");
recordEvent(dragged, { type: "release" });
if (dragged.grab !== null) throw new Error("release event did not clear the grab");

const stylesheet = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const background = stylesheet.match(/background:\s*(#[0-9a-fA-F]{6})/)?.[1];
if (!background) throw new Error("page background color not found in style.css");
const colors = [...Object.values(KIND_COLORS), ...Object.values(MATERIALS).map((material) => material.color), background];
if (new Set(colors.map((color) => color.toLowerCase())).size !== colors.length) throw new Error("kind, material and background colors are not pairwise different");
console.log("ok");
