# Import rejects a bad file

The **Import** button opens a file picker and loads the chosen scenario JSON file. When the chosen file is not valid JSON, does not have the scenario shape, or carries an unsupported format version, the panel's error line shows a clear message and the active scenario and its paused or playing state stay exactly as they were.

This story uses three context files saved beside it: `not-json.json` (plain text that is not JSON), `bad-shape.json` (JSON with a scenario version but an invalid field) and `wrong-version.json` (a scenario that declares format version 2). Upload them through the **Import** control when the steps ask for them.
