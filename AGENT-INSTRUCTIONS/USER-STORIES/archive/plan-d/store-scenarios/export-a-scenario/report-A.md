# Report A: store-scenarios/export-a-scenario

## Steps and results
- Step: Open http://127.0.0.1:8912/ with the preset scene running.
  Result: pass
  Actual: Playground loaded with preset "Opening" active, the cloth scene drawn, and the live Readout showing tick 621, bodies 3, particles 60, constraints 104. The Export button is present in the Scenarios controls.
- Step: Click Export and check that the running scene is not disturbed.
  Result: pass
  Actual: Clicking Export caused no navigation, dialog, error, or visible change. Preset stayed "Opening", Pause remained the available control, and the Readout kept advancing (tick 1559) with the same counts (bodies 3, particles 60, constraints 104); the same scene remained drawn.
- Step: Confirm Export wrote the active scenario to a JSON file download.
  Result: fail
  Actual: Could not verify with the available browser tools: clicking Export produced no download UI or status in the page, and the tools expose no way to observe or access a downloaded file. This is a verification gap, not an observed product defect.

## Improvements
- Export gives no in-page confirmation (such as a filename or status message), so a user cannot tell from the page that a JSON file was downloaded.
- If downloads are expected to be verifiable in user tests, the tester browser tooling should expose the download that was triggered.

## What works well
- Clicking Export left the preset, running state, Readout progression, world counts, and canvas unchanged; no reset or pause occurred.
