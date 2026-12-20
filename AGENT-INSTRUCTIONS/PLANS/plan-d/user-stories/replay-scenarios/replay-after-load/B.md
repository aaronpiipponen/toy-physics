# Replay after a load or import asks for a Reset first - steps

1. Open the physics playground page. Choose **Rope drop** and let the tick run above zero (for example above 50). Type `loaded-run` in **Slot** and press **Save**. Then choose **Opening** and let it run for a couple of seconds. Press **Load** with `loaded-run` in **Slot**.
   - Expected: the saved rope scene is restored at its saved tick and animates (the button reads **Pause**); **Preset** still shows Opening; no notice appears.

2. Press **Pause** (the button reads **Play**) and note the tick value. Press **Replay**.
   - Expected: the scenario notice shows `replay needs a Reset first`; the paused rope scene and tick stay exactly as they were; the button still reads **Play**.

3. Press **Reset**, then press **Play**, let the tick advance above zero, press **Pause** and note the tick value. Press **Replay**.
   - Expected: after **Reset** the selected Opening preset is rebuilt at tick zero and stays paused. After **Play**, **Pause** and the tick note, **Replay** clears the scenario notice, the paused Opening scene stays at the noted tick and the button still reads **Play**.

4. Upload `scenario-paused.json` through the **Import** file input (the file input beside the Import label).
   - Expected: the paused chain-and-circles scene at tick 12 appears; **Preset** still shows Opening; the scenario notice is empty.

5. While paused at tick 12, press **Replay**.
   - Expected: the scenario notice shows `replay needs a Reset first`; the tick stays 12 and the scene does not change.

6. Press **Reset**, press **Play**, let the tick advance above zero, press **Pause** and note the tick value, then press **Replay**.
   - Expected: **Reset** rebuilt the selected Opening preset at tick zero; **Replay** clears the notice and leaves the paused Opening scene at the noted tick.

7. Choose **Ball rain** from the **Preset** list, press **Play** (the button reads **Pause**), let the tick run above zero, press **Pause** (the button reads **Play**), then press **Replay**.
   - Expected: no error notice appears; the paused Ball rain scene stays at its tick and the button still reads **Play**.
