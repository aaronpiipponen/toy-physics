// HUD counters, tool and toggle wiring, scenario controls and camera buttons for the page. A selected tool or an on toggle carries aria-pressed="true".

/** Mount the HUD and buttons and return the world counter update function (with helpers setPaused, setTool, setToggle and setStatus attached). */
export function mountApp(document, hooks) {
  const $ = (id) => document.getElementById(id);
  const tick = $("counter-tick"); const bodies = $("counter-bodies");
  const particles = $("counter-particles"); const constraints = $("counter-constraints");
  const fps = $("counter-fps"); const stepMs = $("counter-step");
  const readout = document.querySelector(".readout");
  const status = $("status");
  const pauseButton = $("pause-button");
  const resetButton = $("reset-button");
  let paused = Boolean(hooks.initialPaused);
  let tool = "drag";

  function setStatus(message) { if (status) status.textContent = message || ""; }
  function setPaused(next) {
    paused = next;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }
  setPaused(paused);

  pauseButton.addEventListener("click", () => { setPaused(!paused); hooks.onTogglePause?.(paused); });
  $("step-button")?.addEventListener("click", () => hooks.onStepOnce?.());
  resetButton.addEventListener("click", () => hooks.onReset?.());

  function setTool(next) {
    tool = next;
    for (const btn of document.querySelectorAll("[data-tool]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.tool === next));
    }
  }
  for (const btn of document.querySelectorAll("[data-tool]")) {
    btn.addEventListener("click", () => { setTool(btn.dataset.tool); hooks.onTool?.(btn.dataset.tool); });
  }

  function wireToggle(id, initial, onChange) {
    const btn = $(id); if (!btn) return { set: () => {} };
    let on = initial;
    const set = (v) => { on = v; btn.setAttribute("aria-pressed", String(on)); };
    set(on);
    btn.addEventListener("click", () => { set(!on); onChange(on); });
    return { set, get: () => on };
  }
  const trailsToggle = wireToggle("trails-button", false, (v) => hooks.onToggleTrails?.(v));
  const shapesToggle = wireToggle("shapes-button", false, (v) => hooks.onToggleShapes?.(v));
  const statsToggle = wireToggle("stats-button", true, (v) => {
    readout?.classList.toggle("hidden", !v);
    hooks.onToggleStats?.(v);
  });

  // Scenarios.
  const presetSelect = $("preset-select");
  presetSelect?.addEventListener("change", () => hooks.onPreset?.(presetSelect.value));
  $("save-button")?.addEventListener("click", () => hooks.onSave?.($("save-name-input")?.value || ""));
  const slotSelect = $("slot-select");
  slotSelect?.addEventListener("change", () => { const inp = $("save-name-input"); if (inp && slotSelect.value) inp.value = slotSelect.value; });
  $("load-button")?.addEventListener("click", () => hooks.onLoad?.(slotSelect?.value || $("save-name-input")?.value || ""));
  $("export-button")?.addEventListener("click", () => hooks.onExport?.());
  $("export-replay-button")?.addEventListener("click", () => hooks.onExportReplay?.());
  $("import-input")?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) hooks.onImport?.(file);
    event.target.value = "";
  });

  // Camera.
  const cam = (id, action) => $(id)?.addEventListener("click", () => hooks.onCamera?.(action));
  cam("zoom-in-button", "zoom-in"); cam("zoom-out-button", "zoom-out");
  cam("pan-left-button", "pan-left"); cam("pan-right-button", "pan-right");
  cam("pan-up-button", "pan-up"); cam("pan-down-button", "pan-down");
  cam("camera-reset-button", "reset");

  /** Update the HUD counters from the world and clock stats. */
  function update(world, stats = {}) {
    if (tick) tick.textContent = String(world.tick);
    if (bodies) bodies.textContent = String(world.bodies.length);
    if (particles) particles.textContent = String(world.particles.length);
    if (constraints) constraints.textContent = String(world.constraints.length);
    if (fps) fps.textContent = String(Math.round(stats.fps || 0));
    if (stepMs) stepMs.textContent = String(Math.round((stats.stepMs || 0) * 10) / 10);
  }
  update.setPaused = setPaused;
  update.setTool = setTool;
  update.setStatus = setStatus;
  update.setToggle = (name, v) => {
    if (name === "trails") trailsToggle.set(v);
    if (name === "shapes") shapesToggle.set(v);
    if (name === "stats") { statsToggle.set(v); readout?.classList.toggle("hidden", !v); }
    if (name === "pause") setPaused(v);
  };
  update.refreshSlots = (names) => {
    if (!slotSelect) return;
    slotSelect.innerHTML = "";
    for (const name of names) {
      const option = document.createElement("option");
      option.value = name; option.textContent = name;
      slotSelect.appendChild(option);
    }
  };
  update.setPreset = (name) => { if (presetSelect) presetSelect.value = name; };
  return update;
}
