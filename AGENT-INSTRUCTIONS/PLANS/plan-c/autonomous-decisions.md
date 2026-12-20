# Autonomous decisions

- **C1 proceeds without a coordinator resolution for `js/app.js` and `index.html`.** The plan's
  shared-file protection exists because the scenarios plan edits the same app state when plans run
  in parallel. This is a serial toy run with no coordinator and no other concurrent plan; the
  active phase C1 explicitly lists `js/app.js` and `index.html` among its touched files and its
  work needs no serialization settlement. Reason: without this, the first detailed phase could not
  run at all though nothing else is editing those files. Undo: revert the phase's commits touching
  those files; a later parallel merge can reconcile them as ordinary parallel work.
