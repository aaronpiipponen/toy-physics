// Keyboard shortcuts for simulation control and pointer tool actions.

const KEY_ACTIONS = new Map([
  [" ", "togglePause"],
  [".", "step"],
  ["r", "reset"],
  ["g", "grab"],
  ["b", "addBody"],
  ["c", "addCloth"],
  ["e", "erase"],
]);

function isEditableTarget(target) {
  if (target === null || target === undefined) return false;
  const tagName = typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") return true;
  return target.isContentEditable === true;
}

/**
 * Return the action name for a keydown event, or null for a repeated key, a ctrl, meta or alt
 * modifier, an unmapped key, or an editable target. A missing target counts as not editable.
 */
export function resolveKeyAction(event) {
  if (event.repeat === true) return null;
  if (event.ctrlKey === true || event.metaKey === true || event.altKey === true) return null;
  if (typeof event.key !== "string") return null;
  if (isEditableTarget(event.target)) return null;
  const action = KEY_ACTIONS.get(event.key.toLowerCase());
  return action === undefined ? null : action;
}

/**
 * Attach one keydown listener to target that resolves each event with resolveKeyAction and, for a
 * mapped action, prevents the default and calls actions[action]().
 */
export function createKeyboardControls(target, actions) {
  target.addEventListener("keydown", (event) => {
    const action = resolveKeyAction(event);
    if (action === null) return;
    event.preventDefault();
    actions[action]();
  });
}
