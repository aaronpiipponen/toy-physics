// Canvas camera pan and zoom mapping between CSS pixels and world coordinates.

/** Return the factor one zoom-in or zoom-out step multiplies the view scale by. */
export const ZOOM_FACTOR = 1.25;

/** Return the distance in CSS pixels one pan step moves the view. */
export const PAN_STEP = 60;

/** Return the smallest allowed camera zoom scale. */
export const MIN_ZOOM = 0.25;

/** Return the largest allowed camera zoom scale. */
export const MAX_ZOOM = 4;

/** Create a camera with zero world offset and unit zoom. */
export function createCamera() {
  return { x: 0, y: 0, zoom: 1 };
}

/** Restore a camera to zero world offset and unit zoom in place. */
export function resetCamera(camera) {
  camera.x = 0;
  camera.y = 0;
  camera.zoom = 1;
  return camera;
}

/** Pan the camera by a CSS pixel delta in place and return it. */
export function panCamera(camera, deltaX, deltaY) {
  camera.x += deltaX / camera.zoom;
  camera.y += deltaY / camera.zoom;
  return camera;
}

/** Zoom the camera in place around a CSS pixel anchor by `factor`, clamped to the allowed zoom range, and return it. */
export function zoomCamera(camera, factor, anchorX, anchorY) {
  const worldX = anchorX / camera.zoom + camera.x;
  const worldY = anchorY / camera.zoom + camera.y;
  const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, camera.zoom * factor));
  camera.zoom = nextZoom;
  camera.x = worldX - anchorX / nextZoom;
  camera.y = worldY - anchorY / nextZoom;
  return camera;
}

/** Convert a CSS pixel point on the canvas to a world point under the camera. */
export function screenToWorld(camera, screenX, screenY) {
  return { x: screenX / camera.zoom + camera.x, y: screenY / camera.zoom + camera.y };
}

/** Convert a world point to a CSS pixel point on the canvas under the camera. */
export function worldToScreen(camera, worldX, worldY) {
  return { x: (worldX - camera.x) * camera.zoom, y: (worldY - camera.y) * camera.zoom };
}
