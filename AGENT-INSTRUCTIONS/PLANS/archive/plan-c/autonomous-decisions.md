# Autonomous decisions

- **C1 proceeds without a coordinator resolution for `js/app.js` and `index.html`.** The plan's
  shared-file protection exists because the scenarios plan edits the same app state when plans run
  in parallel. This is a serial toy run with no coordinator and no other concurrent plan; the
  active phase C1 explicitly lists `js/app.js` and `index.html` among its touched files and its
  work needs no serialization settlement. Reason: without this, the first detailed phase could not
  run at all though nothing else is editing those files. Undo: revert the phase's commits touching
  those files; a later parallel merge can reconcile them as ordinary parallel work.
- **C2 has the same settlement for `js/app.js` and `index.html`.** This serial toy run has no
  coordinator, no scenarios plan work is in flight and C2 explicitly lists both files among its
  touched files for the tool and camera buttons only; no serialization state is settled here.
  Undo: revert C2's commits touching those files; a later parallel merge can reconcile them as
  ordinary parallel work.
- **C3 has the same settlement for `js/app.js` and `index.html`.** This serial toy run has no
  coordinator and no concurrent plan; C3 explicitly lists both files among its touched files for
  the toggle buttons, readout id and keyboard hooks only. Reason: no serialization state is
  settled here. Undo: revert C3's commits touching those files; a later parallel merge can
  reconcile them as ordinary parallel work.
