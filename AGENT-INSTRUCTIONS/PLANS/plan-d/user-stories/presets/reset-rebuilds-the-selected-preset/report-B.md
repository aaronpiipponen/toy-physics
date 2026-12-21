# Report B: presets/reset-rebuilds-the-selected-preset

Base URL tested: http://127.0.0.1:8911/

## Steps and results
- Step 1: Open the playground page.
  Result: pass
  Actual: **Preset** showed **Opening**. First capture read `tick 551 bodies 3 particles 60 constraints 104` and the next read `tick 1259`, so the tick was climbing (the page had already been running for the capture latency; a start at 0 is inferred from the Reset behaviour below). The 3 circles were animating at the bottom of the scene and the cloth grid was drawn top-left.

- Step 2: Let the scene run past tick 20, then select **Pause**.
  Result: pass
  Actual: Tick reached 1865. After clicking **Pause** the button label changed to **Play**; two captures taken apart both read `tick 1865` and the circles/cloth stayed in the same place.

- Step 3: Select **Reset** while paused.
  Result: pass
  Actual: Readout became `tick 0 bodies 3 particles 60 constraints 104`, **Preset** stayed **Opening**, button stayed **Play**, the 3 circles reappeared at their starting positions near the top of the scene, and a repeated capture still read `tick 0`.

- Step 4: Choose **Cloth drape** in the **Preset** list while still paused; note the cloth's starting shape.
  Result: pass
  Actual: **Preset** showed **Cloth drape**. Readout: `tick 0 bodies 0 particles 80 constraints 142`. Button stayed **Play** and the tick stayed at 0 across two captures. Canvas showed the cloth at its starting shape: a flat hanging square grid of cloth, spanning roughly x=240..478, y=184..367 (top row of particles at y≈184, bottom row at y≈367).

- Step 5: Select **Play**, run past tick 30, select **Pause**, record tick and the cloth's later shape, then select **Reset**.
  Result: fail
  Actual: Playing climbed the tick (first capture at 695; paused at 1424; a second play/reset check paused at 4652). In every capture while playing and paused (ticks 695, 1424, 2174, 4652) the cloth was pixel-for-pixel identical to the tick-0 starting grid — it never deformed, sagged or moved, so there was no distinct "later shape" to record. The Reset itself then worked as specified: readout returned to `tick 0 bodies 0 particles 80 constraints 142` and stayed at 0, **Preset** still showed **Cloth drape**, the button still showed **Play**, and the cloth was at the step-4 starting shape. Because the expected "back at its starting shape, not its later shape" difference never existed, the step is marked fail (see Bug 1).

- Step 6: Select **Play**, let the scene run for a moment, then choose **Ball rain** in the **Preset** list without pausing.
  Result: pass
  Actual: **Preset** switched to **Ball rain** while the scene was running; button stayed **Pause** (playing); capture read `tick 778 bodies 24 particles 0 constraints 0` with the 24 circles already falling near the bottom, i.e. the preset had rebuilt at tick 0 and was animating immediately.

- Step 7: Let **Ball rain** run past tick 20, select **Pause**, then select **Reset**.
  Result: pass
  Actual: Paused at `tick 1246 bodies 24 particles 0 constraints 0` with the circles settled at the bottom. After **Reset**: readout `tick 0 bodies 24 particles 0 constraints 0`, **Preset** still **Ball rain**, button stayed **Play**, the 24 circles reappeared scattered across the upper part of the scene (y≈100..250), and two captures apart were identical (tick stayed 0, positions unchanged).

- Step 8: Select **Play**.
  Result: pass
  Actual: Button changed to **Pause**; first capture read `tick 706` with the 24 circles down at the bottom again, i.e. the rebuilt scene animated from tick 0 and the tick climbed.

## Bugs
### Cloth never moves in **Cloth drape** (and the cloth in **Opening** is static too)
- Steps:
  1. While paused at tick 0, select **Cloth drape** in **Preset** (readout `tick 0 bodies 0 particles 80 constraints 142`, flat square 10x8 cloth grid at x≈240..478, y≈184..367).
  2. Select **Play**, wait, then select **Pause**.
  (Reproduced both from the paused state and by choosing **Cloth drape** while already playing.)
- Expected: The cloth deforms/drapes as the simulation runs, so its shape at tick 695/1424/4652 differs from the tick-0 grid.
- Actual: The cloth's geometry is pixel-identical to the tick-0 grid at every capture through tick 4652 (paused at 1424 and again at 4652; also seen at 648 when chosen while playing, and at 695/2174). Only the tick/readout changes. The same static rectangular cloth is visible in **Opening** while its 3 circles fall (captures at ticks 551, 1259, 1865).
- Impact: A preset named **Cloth drape** never drapes, and step 5's check that Reset restores the starting shape "not its later shape" cannot be distinguished because there is no later shape.

### Toolbar shifts horizontally whenever the readout width changes
- Steps:
  1. Pause while the readout is `tick 0 bodies 3 particles 60 constraints 104` — the **Pause** button is at x=448.
  2. Play until the readout is `tick 1865 bodies 3 particles 60 constraints 104` — the **Pause** button is at x=475.
  3. Compare `tick 0 bodies 24 ...` (Pause at x=430) with `tick 706 bodies 24 ...` (Pause at x=448).
- Expected: The **Preset**, **Reset** and Pause/Play controls stay at fixed positions while the counters change.
- Actual: The whole toolbar slides left/right by up to ~45 px as tick/body/particle digits are added or removed; e.g. Pause, Preset, Reset, Slot name all move together. Repeated clicks (Pause then Reset) can land on a shifted target.

## Improvements
- The tick counter runs very fast (several hundred ticks between tool round-trips, e.g. 551 to 1259), so "let it run until the tick reads at least 20/30" always lands in the hundreds or thousands. A slower default speed or a speed control would make the detailed timing steps observable by a person.
- The readout counters are not exposed as page text (the text tool reports no visible text on the page), so they cannot be read by assistive tech or selected/copied; rendering the readout as real DOM text in a fixed-width slot would also remove the toolbar jitter above.

## What works well
- **Pause** freezes both the tick and the scene, and the Pause/Play label toggles correctly.
- **Reset** while paused rebuilds the selected preset at tick 0 and keeps it paused: tick stays at 0, the button stays **Play**, and object positions return to the preset's start (verified for **Opening**, **Cloth drape** and **Ball rain**).
- Choosing a preset from the list while playing rebuilds it at tick 0 and starts it immediately: **Ball rain** showed 24 bodies, 0 particles, 0 constraints, with the circles falling right away, and the button remained **Pause**.
- Preset selection survives **Reset** (both **Cloth drape** and **Ball rain** stayed selected).
- Readout counts matched the story: **Opening** 3 bodies / 60 particles / 104 constraints; **Cloth drape** 0 / 80 / 142; **Ball rain** 24 / 0 / 0.
- After the paused Reset in **Ball rain**, the 24 circles reappear at their scattered starting positions near the top and **Play** restarts animation from tick 0.
