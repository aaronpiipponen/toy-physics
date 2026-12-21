# Report A: export-and-import/import-rejects-a-bad-file

## Steps and results
- Step: Open the playground at http://127.0.0.1:8911/ and note the initial state.
  Result: pass
  Actual: Page loaded on the "Opening" preset with bodies 3, particles 60, constraints 104; the tick was advancing and the Pause button was shown (playing). No error line was visible.
- Step: Upload not-json.json through the Import button while playing.
  Result: pass
  Actual: The error line next to the Import/Replay buttons showed "import file is not valid JSON". The preset stayed "Opening", counters stayed bodies 3 / particles 60 / constraints 104, the tick kept advancing (e.g. 2785 -> 4184), and the button still read "Pause" (playing).
- Step: Upload bad-shape.json through the Import button while playing.
  Result: pass
  Actual: The error line showed "bad scenario shape: particles must be an array". The scenario stayed "Opening"/3/60/104, the tick kept advancing (4184 -> 5387), and the button still read "Pause".
- Step: Upload wrong-version.json through the Import button while playing.
  Result: pass
  Actual: The error line showed "unsupported scenario version: 2". The scenario stayed "Opening"/3/60/104, the tick kept advancing (5387 -> 5875), and the button still read "Pause".
- Step: Click Pause to pause the simulation, then upload bad-shape.json, not-json.json and wrong-version.json through Import while paused.
  Result: pass
  Actual: The button changed to "Play" and the tick froze at 5875. Each upload updated the error line to the matching message ("bad scenario shape: particles must be an array", "import file is not valid JSON", "unsupported scenario version: 2"). The tick stayed frozen at 5875 for all three uploads, the button stayed "Play" (paused), and the preset/counters remained "Opening"/3/60/104.

## Improvements
- The error message does not name the chosen file; when several files are tried, including the filename would make it clearer which import failed.

## What works well
- All three invalid inputs produced specific, readable error messages.
- The active scenario, counters and paused/playing state were unchanged after every rejected import, in both playing and paused modes.
