// Control panel wiring, pointer tools, camera buttons, keyboard shortcuts and HUD counter updates.
import { recordEvent } from "./events.js";
import { bodyContainsPoint } from "./bodies.js";
import { PAN_STEP, ZOOM_FACTOR, panCamera, screenToWorld, zoomCamera } from "./camera.js";

const TOOL_KEYS = { "1": "drag", "2": "body", "3": "cloth", "4": "erase" };
const ADDED_MATERIALS = ["wood", "rubber", "steel", "stone"];

function required(document, id) {
  const element = document.getElementById(id);
  if (element === null) throw new Error(`missing element #${id}`);
  return element;
}

/**
 * Return `{ kind: "particle", item }` for the nearest eligible particle within 24 CSS pixels of
 * the screen point, else `{ kind: "body", item }` for the first body outline containing the world
 * point, else null. Pinned particles are skipped unless `includePinned` is true.
 */
export function pickTarget(world, screenX, screenY, camera, includePinned = false) {
  const point = screenToWorld(camera, screenX, screenY);
  let best = null;
  let bestDistance = 24;
  for (const particle of world.particles) {
    if (particle.pinned && !includePinned) continue;
    const dx = (particle.position.x - point.x) * camera.zoom;
    const dy = (particle.position.y - point.y) * camera.zoom;
    const distance = Math.hypot(dx, dy);
    if (distance <= bestDistance) {
      bestDistance = distance;
      best = { kind: "particle", item: particle };
    }
  }
  if (best !== null) return best;
  for (const body of world.bodies) {
    if (bodyContainsPoint(body, point)) return { kind: "body", item: body };
  }
  return null;
}

/**
 * Mount the control panel, pointer tools, camera buttons, keyboard shortcuts and counter updates.
 * Hooks supply `getWorld()`, `camera`, `onTogglePause(paused)`, `onReset()`, `onStep()`,
 * `onViewChange(view)` and optional `initialPaused`. Returns `update(world, stats)`.
 */
export function mountApp(document, hooks) {
  const tick = required(document, "counter-tick");
  const bodies = required(document, "counter-bodies");
  const particles = required(document, "counter-particles");
  const constraints = required(document, "counter-constraints");
  const fps = required(document, "counter-fps");
  const stepMs = required(document, "counter-step");
  const readout = required(document, "readout");
  const pauseButton = required(document, "pause-button");
  const resetButton = required(document, "reset-button");
  const canvas = required(document, "scene");
  const toolButtons = [...document.querySelectorAll("[data-tool]")];
  const trailsButton = required(document, "toggle-trails");
  const shapesButton = required(document, "toggle-shapes");
  const statsButton = required(document, "toggle-stats");

  let paused = hooks.initialPaused === true;
  let selectedTool = "drag";
  const view = {
    trails: trailsButton.getAttribute("aria-pressed") === "true",
    shapes: shapesButton.getAttribute("aria-pressed") === "true",
    stats: statsButton.getAttribute("aria-pressed") === "true",
  };

  function showPaused() {
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }

  function setPaused(next) {
    paused = next;
    showPaused();
    hooks.onTogglePause(paused);
  }

  function selectTool(tool) {
    selectedTool = tool;
    for (const button of toolButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.tool === tool));
    }
  }

  function showView() {
    trailsButton.setAttribute("aria-pressed", String(view.trails));
    shapesButton.setAttribute("aria-pressed", String(view.shapes));
    statsButton.setAttribute("aria-pressed", String(view.stats));
    readout.hidden = !view.stats;
    hooks.onViewChange({ ...view });
  }

  showPaused();
  selectTool(selectedTool);
  showView();

  pauseButton.addEventListener("click", () => setPaused(!paused));
  resetButton.addEventListener("click", () => {
    activeDrag = null;
    hooks.onReset();
  });
  for (const button of toolButtons) {
    button.addEventListener("click", () => selectTool(button.dataset.tool));
  }
  trailsButton.addEventListener("click", () => {
    view.trails = !view.trails;
    showView();
  });
  shapesButton.addEventListener("click", () => {
    view.shapes = !view.shapes;
    showView();
  });
  statsButton.addEventListener("click", () => {
    view.stats = !view.stats;
    showView();
  });

  function canvasCenter() {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.width / 2, y: rect.height / 2 };
  }

  required(document, "camera-left").addEventListener("click", () => panCamera(hooks.camera, -PAN_STEP, 0));
  required(document, "camera-right").addEventListener("click", () => panCamera(hooks.camera, PAN_STEP, 0));
  required(document, "camera-up").addEventListener("click", () => panCamera(hooks.camera, 0, -PAN_STEP));
  required(document, "camera-down").addEventListener("click", () => panCamera(hooks.camera, 0, PAN_STEP));
  required(document, "camera-zoom-in").addEventListener("click", () => {
    const center = canvasCenter();
    zoomCamera(hooks.camera, ZOOM_FACTOR, center.x, center.y);
  });
  required(document, "camera-zoom-out").addEventListener("click", () => {
    const center = canvasCenter();
    zoomCamera(hooks.camera, 1 / ZOOM_FACTOR, center.x, center.y);
  });

  let activeDrag = null;

  function pointerWorld(event) {
    const rect = canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;
    return {
      screenX,
      screenY,
      worldPoint: screenToWorld(hooks.camera, screenX, screenY),
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    const world = hooks.getWorld();
    const { screenX, screenY, worldPoint } = pointerWorld(event);
    if (selectedTool === "drag") {
      const target = pickTarget(world, screenX, screenY, hooks.camera);
      if (target === null) return;
      recordEvent(world, { type: "grab", targetId: target.item.id, point: worldPoint });
      activeDrag = { pointerId: event.pointerId, world };
      canvas.setPointerCapture(event.pointerId);
      return;
    }
    if (selectedTool === "body") {
      const material = ADDED_MATERIALS[world.bodies.length % ADDED_MATERIALS.length];
      recordEvent(world, {
        type: "add-body",
        position: worldPoint,
        radius: 18,
        density: 1,
        material,
      });
      return;
    }
    if (selectedTool === "cloth") {
      recordEvent(world, {
        type: "add-cloth",
        origin: worldPoint,
        columns: 5,
        rows: 4,
        spacing: 18,
      });
      return;
    }
    if (selectedTool === "erase") {
      const target = pickTarget(world, screenX, screenY, hooks.camera, true);
      if (target !== null) recordEvent(world, { type: "erase", targetId: target.item.id });
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (activeDrag === null || activeDrag.pointerId !== event.pointerId) return;
    if (activeDrag.world !== hooks.getWorld()) {
      activeDrag = null;
      return;
    }
    event.preventDefault();
    const { worldPoint } = pointerWorld(event);
    recordEvent(activeDrag.world, { type: "move", point: worldPoint });
  });

  function finishDrag(event) {
    if (activeDrag === null || activeDrag.pointerId !== event.pointerId) return;
    const drag = activeDrag;
    activeDrag = null;
    if (drag.world === hooks.getWorld() && drag.world.grab !== null) {
      recordEvent(drag.world, { type: "release" });
    }
  }

  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const target = event.target;
    if (target !== null && typeof target.closest === "function" && target.closest("input, select, textarea, [contenteditable]")) {
      return;
    }
    const key = event.key;
    if (key === " " || key === "p" || key === "P") {
      event.preventDefault();
      setPaused(!paused);
      return;
    }
    if (key === "r" || key === "R") {
      event.preventDefault();
      activeDrag = null;
      hooks.onReset();
      return;
    }
    if (key === "n" || key === "N" || key === ".") {
      event.preventDefault();
      if (!paused) setPaused(true);
      hooks.onStep();
      return;
    }
    if (key in TOOL_KEYS) {
      event.preventDefault();
      selectTool(TOOL_KEYS[key]);
      return;
    }
    if (key === "ArrowLeft") {
      event.preventDefault();
      panCamera(hooks.camera, -PAN_STEP, 0);
      return;
    }
    if (key === "ArrowRight") {
      event.preventDefault();
      panCamera(hooks.camera, PAN_STEP, 0);
      return;
    }
    if (key === "ArrowUp") {
      event.preventDefault();
      panCamera(hooks.camera, 0, -PAN_STEP);
      return;
    }
    if (key === "ArrowDown") {
      event.preventDefault();
      panCamera(hooks.camera, 0, PAN_STEP);
      return;
    }
    if (key === "+" || key === "=") {
      event.preventDefault();
      const center = canvasCenter();
      zoomCamera(hooks.camera, ZOOM_FACTOR, center.x, center.y);
      return;
    }
    if (key === "-" || key === "_") {
      event.preventDefault();
      const center = canvasCenter();
      zoomCamera(hooks.camera, 1 / ZOOM_FACTOR, center.x, center.y);
    }
  });

  return function update(world, stats = {}) {
    tick.textContent = String(world.tick);
    bodies.textContent = String(world.bodies.length);
    particles.textContent = String(world.particles.length);
    constraints.textContent = String(world.constraints.length);
    fps.textContent = String(Math.round(stats.fps ?? 0));
    stepMs.textContent = (stats.stepMs ?? 0).toFixed(1);
  };
}
