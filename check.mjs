// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, FIXED_DT, SUBSTEPS, SEED } from "./js/world.js";
import "./js/cloth.js";
import { makeFallingCircle, makePolygon, bodyOutline, stepRigidBodies } from "./js/bodies.js";
import { candidatePairs, findContacts, solveContacts } from "./js/collision.js";
import { length } from "./js/vec2.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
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
for (const body of first.bodies) {
  if (body.position.y !== 540 - body.radius) {
    throw new Error(`body at y ${body.position.y} does not rest on the floor for radius ${body.radius}`);
  }
}
const phoneWorld = createWorld(SEED, 390, 844);
const phoneStartY = phoneWorld.bodies.map((body) => body.position.y);
for (let index = 0; index < phoneWorld.bodies.length; index += 1) {
  const body = phoneWorld.bodies[index];
  if (body.position.x - body.radius < 0 || body.position.x + body.radius > 390
    || body.position.y - body.radius < 0 || body.position.y + body.radius > 844) {
    throw new Error(`phone body ${index} outline ${body.position.x - body.radius},${body.position.y - body.radius} to ${body.position.x + body.radius},${body.position.y + body.radius} lies outside the 390 by 844 world`);
  }
}
for (let index = 0; index < phoneWorld.particles.length; index += 1) {
  const particle = phoneWorld.particles[index];
  if (particle.position.x < 0 || particle.position.x > 390) {
    throw new Error(`phone particle ${index} position.x ${particle.position.x} lies outside 0 to 390`);
  }
}
for (let tick = 0; tick < 30; tick += 1) stepWorld(phoneWorld);
for (let index = 0; index < phoneWorld.bodies.length; index += 1) {
  const body = phoneWorld.bodies[index];
  if (!(body.position.y > phoneStartY[index])) {
    throw new Error(`phone body ${index} position.y ${body.position.y} is not below its tick 0 value ${phoneStartY[index]} after 30 ticks`);
  }
  if (!(body.position.y < 844 - body.radius)) {
    throw new Error(`phone body ${index} position.y ${body.position.y} is at rest on the floor after 30 ticks`);
  }
}
const firstBody = first.bodies[0];
const expectedMass = Math.PI * firstBody.radius * firstBody.radius;
if (firstBody.angle !== 0 || firstBody.angularVelocity !== 0) {
  throw new Error(`body angle ${firstBody.angle} and angular velocity ${firstBody.angularVelocity} are not zero`);
}
if (firstBody.mass !== expectedMass) {
  throw new Error(`body mass ${firstBody.mass} does not equal ${expectedMass}`);
}
if (firstBody.inertia !== 0.5 * expectedMass * firstBody.radius * firstBody.radius) {
  throw new Error(`body inertia ${firstBody.inertia} does not equal ${0.5 * expectedMass * firstBody.radius * firstBody.radius}`);
}
for (let index = 0; index < first.bodies.length; index += 1) {
  const body = first.bodies[index];
  if (index > 0 && body.id !== first.bodies[index - 1].id + 1) {
    throw new Error(`body ${index} id ${body.id} does not follow id ${first.bodies[index - 1].id} by one`);
  }
  if (first.bodies.slice(0, index).some((other) => other.id === body.id)) {
    throw new Error(`body ${index} id ${body.id} repeats an earlier body id`);
  }
}
const lastBody = first.bodies[first.bodies.length - 1];
if (first.nextId !== lastBody.id + 1) {
  throw new Error(`world nextId ${first.nextId} does not equal last body id ${lastBody.id} plus one`);
}
const idWorld = createWorld(SEED, 960, 540);
const expectedId = idWorld.nextId;
const madeBody = makeFallingCircle(idWorld, { x: 100, y: 100 }, 10);
if (madeBody.id !== expectedId) {
  throw new Error(`made body id ${madeBody.id} does not equal ${expectedId}`);
}
if (idWorld.nextId !== expectedId + 1) {
  throw new Error(`world nextId ${idWorld.nextId} does not equal made body id ${madeBody.id} plus one`);
}
const contactWorld = createWorld(SEED, 960, 540);
const contactBody = contactWorld.bodies[0];
contactBody.position.y = contactWorld.height - contactBody.radius;
contactBody.velocity = { x: 100, y: 100 };
stepRigidBodies(contactWorld, FIXED_DT / SUBSTEPS);
if (!(contactBody.velocity.y < 0 && Math.abs(Math.abs(contactBody.velocity.y) - 100 * 0.2) <= 2)) {
  throw new Error(`floor restitution produced velocity.y ${contactBody.velocity.y}, expected a negative value near ${-100 * 0.2}`);
}
if (Math.abs(contactBody.velocity.x - 100 * 0.99 * 0.6) > 2) {
  throw new Error(`floor friction produced velocity.x ${contactBody.velocity.x}, expected a value near ${100 * 0.99 * 0.6}`);
}
const angleWorld = createWorld(SEED, 960, 540);
const angleBody = angleWorld.bodies[0];
angleBody.angle = 0.25;
angleBody.angularVelocity = 2;
angleBody.position = { x: 480, y: 100 };
stepRigidBodies(angleWorld, FIXED_DT / SUBSTEPS);
const expectedAngle = 0.25 + 2 * (FIXED_DT / SUBSTEPS);
if (Math.abs(angleBody.angle - expectedAngle) > 0.001) {
  throw new Error(`angle advance produced angle ${angleBody.angle}, expected a value near ${expectedAngle}`);
}
const densityWorld = createWorld(SEED, 960, 540);
const expectedDensityId = densityWorld.nextId;
const densityBody = makeFallingCircle(densityWorld, { x: 100, y: 100 }, 10, 2);
if (densityBody.id !== expectedDensityId) {
  throw new Error(`density body id ${densityBody.id} does not equal ${expectedDensityId}`);
}
if (densityBody.density !== 2) {
  throw new Error(`density body density ${densityBody.density} does not equal 2`);
}
if (densityBody.material !== "default") {
  throw new Error(`density body material ${densityBody.material} does not equal default`);
}
const expectedDensityMass = 2 * Math.PI * 10 * 10;
if (densityBody.mass !== expectedDensityMass) {
  throw new Error(`density body mass ${densityBody.mass} does not equal ${expectedDensityMass}`);
}
if (densityBody.inertia !== 0.5 * densityBody.mass * 10 * 10) {
  throw new Error(`density body inertia ${densityBody.inertia} does not equal ${0.5 * densityBody.mass * 10 * 10}`);
}
const wallWorld = createWorld(SEED, 960, 540);
const wallBody = wallWorld.bodies[0];
wallBody.position = { x: wallBody.radius + 1, y: 100 };
wallBody.velocity = { x: -300, y: 0 };
stepWorld(wallWorld);
if (wallBody.position.x < wallBody.radius) {
  throw new Error(`side wall contact produced position.x ${wallBody.position.x}, expected at least radius ${wallBody.radius}`);
}
if (!(wallBody.velocity.x > 0)) {
  throw new Error(`side wall contact produced velocity.x ${wallBody.velocity.x}, expected a positive value`);
}
const rightWallWorld = createWorld(SEED, 960, 540);
const rightWallBody = rightWallWorld.bodies[0];
rightWallBody.position = { x: rightWallWorld.width - rightWallBody.radius - 1, y: 100 };
rightWallBody.velocity = { x: 300, y: 0 };
stepWorld(rightWallWorld);
if (!(rightWallBody.position.x <= rightWallWorld.width - rightWallBody.radius)) {
  throw new Error(`right wall contact produced position.x ${rightWallBody.position.x}, expected at most ${rightWallWorld.width - rightWallBody.radius}`);
}
if (!(rightWallBody.velocity.x < 0)) {
  throw new Error(`right wall contact produced velocity.x ${rightWallBody.velocity.x}, expected a negative value`);
}
const polygonWorld = createWorld(SEED, 960, 540);
const expectedPolygonId = polygonWorld.nextId;
const squarePoints = [{ x: -10, y: -10 }, { x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 }];
const polygonBody = makePolygon(polygonWorld, { x: 100, y: 100 }, squarePoints, 2);
if (polygonBody.id !== expectedPolygonId) {
  throw new Error(`polygon body id ${polygonBody.id} does not equal ${expectedPolygonId}`);
}
if (polygonBody.mass !== 2 * 400) {
  throw new Error(`polygon body mass ${polygonBody.mass} does not equal ${2 * 400}`);
}
const expectedPolygonInertia = 2 * (160000 + 160000) / 12;
if (polygonBody.inertia !== expectedPolygonInertia) {
  throw new Error(`polygon body inertia ${polygonBody.inertia} does not equal ${expectedPolygonInertia}`);
}
polygonBody.angle = Math.PI / 2;
const rotatedPoint = bodyOutline(polygonBody).points[0];
if (Math.abs(rotatedPoint.x - 110) > 0.001 || Math.abs(rotatedPoint.y - 90) > 0.001) {
  throw new Error(`rotated outline point ${rotatedPoint.x},${rotatedPoint.y} does not equal 110,90`);
}
const gridWorld = createWorld(SEED, 960, 540);
const grid = [];
for (let row = 0; row < 15; row += 1) {
  for (let col = 0; col < 15; col += 1) {
    grid.push(makeFallingCircle(gridWorld, { x: 64 + 128 * col, y: 64 + 128 * row }, 10));
  }
}
if (candidatePairs(grid).length !== 0) {
  throw new Error(`grid candidate pairs ${candidatePairs(grid).length} does not equal 0`);
}
const neighbor = makeFallingCircle(gridWorld, { x: 74, y: 64 }, 10);
const neighborPairs = candidatePairs([...grid, neighbor]);
if (neighborPairs.length !== 1 || neighborPairs[0][0] !== grid[0] || neighborPairs[0][1] !== neighbor) {
  throw new Error(`neighbor candidate pairs ${neighborPairs.length} does not hold the first grid body and the neighbor in id order`);
}
const satWorld = createWorld(SEED, 960, 540);
const satSquareA = makePolygon(satWorld, { x: 100, y: 100 }, squarePoints);
const satSquareB = makePolygon(satWorld, { x: 115, y: 100 }, squarePoints);
const squareContacts = findContacts([satSquareA, satSquareB]);
if (squareContacts.length !== 1) {
  throw new Error(`square contacts ${squareContacts.length} does not equal 1`);
}
const squareContact = squareContacts[0];
if (Math.abs(squareContact.depth - 5) > 0.001) {
  throw new Error(`square contact depth ${squareContact.depth} does not equal 5`);
}
if (Math.abs(squareContact.normal.x - 1) > 0.001 || Math.abs(squareContact.normal.y) > 0.001) {
  throw new Error(`square contact normal ${squareContact.normal.x},${squareContact.normal.y} does not equal 1,0`);
}
if (Math.abs(squareContact.point.x - 107.5) > 0.001) {
  throw new Error(`square contact point.x ${squareContact.point.x} does not equal 107.5`);
}
if (Math.abs(squareContact.point.y - 100) > 0.001) {
  throw new Error(`square contact point.y ${squareContact.point.y} does not equal 100`);
}
const separatedWorld = createWorld(SEED, 960, 540);
const separatedA = makePolygon(separatedWorld, { x: 100, y: 100 }, squarePoints);
const separatedB = makePolygon(separatedWorld, { x: 140, y: 100 }, squarePoints);
const separatedContacts = findContacts([separatedA, separatedB]);
if (separatedContacts.length !== 0) {
  throw new Error(`separated square contacts ${separatedContacts.length} does not equal 0`);
}
const circleSatWorld = createWorld(SEED, 960, 540);
const circleSatSquare = makePolygon(circleSatWorld, { x: 100, y: 100 }, squarePoints);
const circleSatCircle = makeFallingCircle(circleSatWorld, { x: 115, y: 100 }, 10);
const circleSatContacts = findContacts([circleSatSquare, circleSatCircle]);
if (circleSatContacts.length !== 1) {
  throw new Error(`circle square contacts ${circleSatContacts.length} does not equal 1`);
}
const circleSatContact = circleSatContacts[0];
if (Math.abs(circleSatContact.depth - 5) > 0.001) {
  throw new Error(`circle square contact depth ${circleSatContact.depth} does not equal 5`);
}
if (Math.abs(circleSatContact.normal.x - 1) > 0.001 || Math.abs(circleSatContact.normal.y) > 0.001) {
  throw new Error(`circle square contact normal ${circleSatContact.normal.x},${circleSatContact.normal.y} does not equal 1,0`);
}
const impulseWorld = createWorld(SEED, 960, 540);
const impulseA = makeFallingCircle(impulseWorld, { x: 100, y: 100 }, 10);
const impulseB = makeFallingCircle(impulseWorld, { x: 115, y: 100 }, 10);
impulseA.velocity = { x: 0, y: 0 };
impulseB.velocity = { x: -120, y: 50 };
const impulseContacts = findContacts([impulseA, impulseB]);
if (impulseContacts.length !== 1) {
  throw new Error(`circle impulse contacts ${impulseContacts.length} does not equal 1`);
}
const impulseContact = impulseContacts[0];
if (Math.abs(impulseContact.depth - 5) > 0.001) {
  throw new Error(`circle impulse contact depth ${impulseContact.depth} does not equal 5`);
}
if (Math.abs(impulseContact.normal.x - 1) > 0.001 || Math.abs(impulseContact.normal.y) > 0.001) {
  throw new Error(`circle impulse contact normal ${impulseContact.normal.x},${impulseContact.normal.y} does not equal 1,0`);
}
if (Math.abs(impulseContact.point.x - 107.5) > 0.001 || Math.abs(impulseContact.point.y - 100) > 0.001) {
  throw new Error(`circle impulse contact point ${impulseContact.point.x},${impulseContact.point.y} does not equal 107.5,100`);
}
solveContacts(impulseWorld, FIXED_DT / SUBSTEPS);
if (Math.abs((impulseB.velocity.x - impulseA.velocity.x) - 24) > 1) {
  throw new Error(`circle impulse relative velocity.x ${impulseB.velocity.x - impulseA.velocity.x} does not equal 24 within 1`);
}
if (Math.abs(impulseA.velocity.x - -72) > 1) {
  throw new Error(`circle impulse velocity.x ${impulseA.velocity.x} does not equal -72 within 1`);
}
if (Math.abs((impulseB.velocity.y - impulseA.velocity.y) - 33.33) > 1) {
  throw new Error(`circle impulse tangential relative velocity.y ${impulseB.velocity.y - impulseA.velocity.y} does not equal 33.33 within 1`);
}
for (const contact of findContacts([impulseA, impulseB])) {
  if (contact.depth > 0.001) {
    throw new Error(`circle impulse overlap depth ${contact.depth} exceeds 0.001 after correction`);
  }
}
const offCenterWorld = createWorld(SEED, 960, 540);
const leftSquare = makePolygon(offCenterWorld, { x: 100, y: 100 }, squarePoints);
const rightSquare = makePolygon(offCenterWorld, { x: 115, y: 106 }, squarePoints);
rightSquare.velocity = { x: -120, y: 0 };
const offCenterContacts = findContacts([leftSquare, rightSquare]);
if (offCenterContacts.length !== 1) {
  throw new Error(`off center contacts ${offCenterContacts.length} does not equal 1`);
}
if (Math.abs(offCenterContacts[0].point.y - 103) > 0.001) {
  throw new Error(`off center contact point.y ${offCenterContacts[0].point.y} does not equal 103`);
}
solveContacts(offCenterWorld, FIXED_DT / SUBSTEPS);
if (!(leftSquare.angularVelocity > 1)) {
  throw new Error(`off center impulse left angular velocity ${leftSquare.angularVelocity} is not above 1`);
}
if (!(rightSquare.angularVelocity > 1)) {
  throw new Error(`off center impulse right angular velocity ${rightSquare.angularVelocity} is not above 1`);
}
if (Math.abs(rightSquare.velocity.x - -56.6) > 1) {
  throw new Error(`off center impulse right velocity.x ${rightSquare.velocity.x} does not equal -56.6 within 1`);
}
if (Math.abs(leftSquare.velocity.x - -63.4) > 1) {
  throw new Error(`off center impulse left velocity.x ${leftSquare.velocity.x} does not equal -63.4 within 1`);
}
if (!(rightSquare.velocity.x > -120)) {
  throw new Error(`off center impulse velocity.x ${rightSquare.velocity.x} did not increase from -120`);
}
const containmentWorld = createWorld(SEED, 960, 540);
const bigSquarePoints = squarePoints.map((point) => ({ x: point.x * 2, y: point.y * 2 }));
const containmentA = makePolygon(containmentWorld, { x: 100, y: 100 }, bigSquarePoints);
const containmentB = makePolygon(containmentWorld, { x: 105, y: 100 }, squarePoints);
const containmentContacts = findContacts([containmentA, containmentB]);
if (containmentContacts.length !== 1) {
  throw new Error(`containment contacts ${containmentContacts.length} does not equal 1`);
}
const containmentContact = containmentContacts[0];
if (Math.abs(containmentContact.depth - 25) > 0.001) {
  throw new Error(`containment contact depth ${containmentContact.depth} does not equal 25`);
}
if (Math.abs(containmentContact.normal.x - 1) > 0.001 || Math.abs(containmentContact.normal.y) > 0.001) {
  throw new Error(`containment contact normal ${containmentContact.normal.x},${containmentContact.normal.y} does not equal 1,0`);
}
if (Math.abs(containmentContact.point.x - 107.5) > 0.001 || Math.abs(containmentContact.point.y - 100) > 0.001) {
  throw new Error(`containment contact point ${containmentContact.point.x},${containmentContact.point.y} does not equal 107.5,100`);
}
const dotZeroWorld = createWorld(SEED, 960, 540);
const trianglePoints = [{ x: -20, y: -20 }, { x: 20, y: -20 }, { x: -20, y: 20 }];
const smallSquarePoints = squarePoints.map((point) => ({ x: point.x / 2, y: point.y / 2 }));
const dotZeroA = makePolygon(dotZeroWorld, { x: 100, y: 100 }, trianglePoints);
const dotZeroB = makePolygon(dotZeroWorld, { x: 100 - 20 / 3, y: 100 - 20 / 3 }, smallSquarePoints);
const dotZeroContacts = findContacts([dotZeroA, dotZeroB]);
if (dotZeroContacts.length !== 1) {
  throw new Error(`dot zero contacts ${dotZeroContacts.length} does not equal 1`);
}
const dotZeroContact = dotZeroContacts[0];
if (Math.abs(dotZeroContact.depth - 16.5) > 0.05) {
  throw new Error(`dot zero contact depth ${dotZeroContact.depth} does not equal 16.5 within 0.05`);
}
if (!(dotZeroContact.normal.x > 0.7 && dotZeroContact.normal.y > 0.7)) {
  throw new Error(`dot zero contact normal ${dotZeroContact.normal.x},${dotZeroContact.normal.y} does not have both components above 0.7`);
}
const circleBoundaryWorld = createWorld(SEED, 960, 540);
const circleBoundarySquare = makePolygon(circleBoundaryWorld, { x: 100, y: 100 }, squarePoints);
const circleBoundaryCircle = makeFallingCircle(circleBoundaryWorld, { x: 118, y: 103 }, 10);
const circleBoundaryContacts = findContacts([circleBoundarySquare, circleBoundaryCircle]);
if (circleBoundaryContacts.length !== 1) {
  throw new Error(`circle boundary contacts ${circleBoundaryContacts.length} does not equal 1`);
}
const circleBoundaryContact = circleBoundaryContacts[0];
if (Math.abs(circleBoundaryContact.depth - 2) > 0.001) {
  throw new Error(`circle boundary contact depth ${circleBoundaryContact.depth} does not equal 2`);
}
if (Math.abs(circleBoundaryContact.normal.x - 1) > 0.001 || Math.abs(circleBoundaryContact.normal.y) > 0.001) {
  throw new Error(`circle boundary contact normal ${circleBoundaryContact.normal.x},${circleBoundaryContact.normal.y} does not equal 1,0`);
}
if (Math.abs(circleBoundaryContact.point.x - 109) > 0.001 || Math.abs(circleBoundaryContact.point.y - 101.5) > 0.001) {
  throw new Error(`circle boundary contact point ${circleBoundaryContact.point.x},${circleBoundaryContact.point.y} does not equal 109,101.5`);
}
const wakeWorld = createWorld(SEED, 960, 540);
const sleepingCircle = makeFallingCircle(wakeWorld, { x: 100, y: 100 }, 10);
sleepingCircle.sleeping = true;
sleepingCircle.velocity = { x: 0, y: 0 };
const wakingCircle = makeFallingCircle(wakeWorld, { x: 115, y: 100 }, 10);
wakingCircle.velocity = { x: -120, y: 0 };
solveContacts(wakeWorld, FIXED_DT / SUBSTEPS);
if (sleepingCircle.sleeping !== false) {
  throw new Error("wake on contact did not clear the sleeping state");
}
if (!(sleepingCircle.velocity.x < -1)) {
  throw new Error(`wake on contact produced velocity.x ${sleepingCircle.velocity.x}, expected below -1`);
}
const materialWorld = createWorld(SEED, 960, 540);
const materialNextId = materialWorld.nextId;
const materialBodyCount = materialWorld.bodies.length;
let circleMaterialThrew = false;
try {
  makeFallingCircle(materialWorld, { x: 100, y: 100 }, 10, 1, "toString");
} catch {
  circleMaterialThrew = true;
}
if (!circleMaterialThrew) {
  throw new Error("unknown material toString did not throw for a circle maker");
}
let polygonMaterialThrew = false;
try {
  makePolygon(materialWorld, { x: 200, y: 100 }, squarePoints, 1, "constructor");
} catch {
  polygonMaterialThrew = true;
}
if (!polygonMaterialThrew) {
  throw new Error("unknown material constructor did not throw for a polygon maker");
}
if (materialWorld.nextId !== materialNextId || materialWorld.bodies.length !== materialBodyCount) {
  throw new Error(`unknown material throw consumed an id or added a body, nextId ${materialWorld.nextId} and bodies ${materialWorld.bodies.length}`);
}
const orderingWorld = createWorld(SEED, 960, 540);
const orderingA = makeFallingCircle(orderingWorld, { x: 100, y: 100 }, 10);
const orderingB = makeFallingCircle(orderingWorld, { x: 110, y: 100 }, 10);
const orderingC = makeFallingCircle(orderingWorld, { x: 105, y: 100 }, 10);
const orderingContacts = findContacts([orderingC, orderingA, orderingB]);
if (orderingContacts.length !== 3) {
  throw new Error(`ordering contacts ${orderingContacts.length} does not equal 3`);
}
if (orderingContacts[0].a !== orderingA || orderingContacts[0].b !== orderingB
  || orderingContacts[1].a !== orderingA || orderingContacts[1].b !== orderingC
  || orderingContacts[2].a !== orderingB || orderingContacts[2].b !== orderingC) {
  throw new Error("ordering contacts are not A-B, A-C, B-C in that order");
}
const stackWorld = createWorld(SEED, 960, 540);
stackWorld.bodies.length = 0;
const lowerCircle = makeFallingCircle(stackWorld, { x: 200, y: 530 }, 10);
const upperCircle = makeFallingCircle(stackWorld, { x: 200, y: 506 }, 10);
for (let tick = 0; tick < 1200; tick += 1) stepWorld(stackWorld);
if (Math.abs(lowerCircle.position.y - 530) > 3) {
  throw new Error(`stack lower circle position.y ${lowerCircle.position.y} is not within 3 of 530`);
}
if (Math.abs(upperCircle.position.y - 510) > 3) {
  throw new Error(`stack upper circle position.y ${upperCircle.position.y} is not within 3 of 510`);
}
if (!(length(lowerCircle.velocity) < 5)) {
  throw new Error(`stack lower circle speed ${length(lowerCircle.velocity)} is not below 5`);
}
if (!(length(upperCircle.velocity) < 5)) {
  throw new Error(`stack upper circle speed ${length(upperCircle.velocity)} is not below 5`);
}
if (upperCircle.sleeping !== true) {
  throw new Error("stack upper circle is not sleeping");
}
const stackLowerY = lowerCircle.position.y;
const stackUpperY = upperCircle.position.y;
for (let tick = 0; tick < 120; tick += 1) stepWorld(stackWorld);
if (lowerCircle.position.y !== stackLowerY || upperCircle.position.y !== stackUpperY) {
  throw new Error(`sleeping stack moved from ${stackLowerY},${stackUpperY} to ${lowerCircle.position.y},${upperCircle.position.y}`);
}
const heldWorld = createWorld(SEED, 960, 540);
heldWorld.bodies.length = 0;
heldWorld.settings.gravityY = 0;
const heldSquare = makePolygon(heldWorld, { x: 100, y: 100 }, squarePoints);
const otherSquare = makePolygon(heldWorld, { x: 200, y: 100 }, squarePoints);
heldWorld.grab = { target: heldSquare, point: { x: 400, y: 100 } };
for (let tick = 0; tick < 240; tick += 1) {
  const toPoint = { x: heldWorld.grab.point.x - heldSquare.position.x, y: heldWorld.grab.point.y - heldSquare.position.y };
  const toPointLength = length(toPoint);
  heldSquare.velocity = toPointLength > 0
    ? { x: toPoint.x / toPointLength * 150, y: toPoint.y / toPointLength * 150 }
    : { x: 0, y: 0 };
  stepWorld(heldWorld);
  if (heldSquare.sleeping !== false) {
    throw new Error(`held body is sleeping at tick ${heldWorld.tick}`);
  }
  for (const contact of findContacts([heldSquare, otherSquare])) {
    if (contact.depth > 0.01) {
      throw new Error(`held body overlap depth ${contact.depth} exceeds 0.01 at tick ${heldWorld.tick}`);
    }
  }
}
if (!(heldSquare.position.x > 170)) {
  throw new Error(`held body position.x ${heldSquare.position.x} did not pass 170`);
}
if (!(otherSquare.position.x > 200)) {
  throw new Error(`other body position.x ${otherSquare.position.x} did not pass 200`);
}
console.log("ok");
