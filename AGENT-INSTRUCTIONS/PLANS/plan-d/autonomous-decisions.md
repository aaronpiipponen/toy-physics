# Autonomous decisions

- **Loaded scenarios take the current canvas width and height.** The saved scenario document and
  the shared design omit canvas size, and `deserializeWorld(data, width, height)` receives the
  current canvas size from the load call, so a scenario saved on one canvas size loads into the
  current view without carrying dimensions in durable data. Reason: requirements item 49 lists the
  saved fields without width or height, and the scoped plan keeps canvas size out of the saved
  record. Undo: add width and height to the saved document and restore them from the document
  instead of the current canvas size.
