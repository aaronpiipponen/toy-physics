# Import rejects a bad file - detailed steps

1. Open the playground page, choose **Cloth drape**, let the scene run until the tick reads at least 20, and select **Pause** so the button shows **Play**. Record the tick T, the readout counts and the cloth's shape.

2. Select **Import** and choose the context file `not-json.json`.
   - Expected: the error line shows `import file is not valid JSON`; the scene stays the paused cloth at tick T with the same shape and readout counts; **Pause** still shows **Play** and the tick stays at T; **Preset** still shows **Cloth drape**.

3. Select **Import** and choose the context file `bad-shape.json`.
   - Expected: the error line shows `bad scenario shape: particles must be an array`; the active scene, tick T, readout counts and paused state are still unchanged from step 1; **Preset** still shows **Cloth drape**.

4. Select **Import** and choose the context file `wrong-version.json`.
   - Expected: the error line shows `unsupported scenario version: 2`; the active scene, tick T, readout counts and paused state are still unchanged from step 1; **Preset** still shows **Cloth drape**.

5. Select **Play** and let the scene run until the tick has climbed several ticks. Without pausing, select **Import** and choose `wrong-version.json` again.
   - Expected: the error line shows `unsupported scenario version: 2`; the scene keeps running and is not replaced (**Pause** button still shows **Pause**, the tick keeps climbing); **Preset** still shows **Cloth drape**.
