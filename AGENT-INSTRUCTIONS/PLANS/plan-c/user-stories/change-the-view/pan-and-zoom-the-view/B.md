# Pan and zoom the view at phone width

## Steps

1. Set the browser viewport to a phone size, about 390 pixels wide and 844 pixels tall, and open the playground page at the address the tester session is configured to load.
   - Expected: the page loads with the readout, tools, toggles, Reset, and camera buttons above an animating canvas showing the cloth patch, three solid circles and the floor line.

2. Click Pause to hold the scene still and note where the cloth patch, circles and floor line sit on the canvas.
   - Expected: the scene stops moving and the tick counter stops increasing, so any shift in what is drawn comes only from the camera.

3. Click Pan right once.
   - Expected: the whole scene shifts left by one noticeable step, with the cloth patch, circles and floor line moving together, so the canvas shows the area further to the right in the world. The controls above the canvas stay in place.

4. Click Pan left twice.
   - Expected: the first press shifts the scene right by one step, back to the opening view. The second press shifts it another equal step to the right, showing the area further to the left. Items may move past a canvas edge as the view moves, but everything still in view moves together.

5. Click Reset to return to the opening view, then click Pan up once.
   - Expected: the scene shifts down by one noticeable step, showing the area further up in the world.

6. Click Pan down twice.
   - Expected: the first press shifts the scene back up by one step to the view before Pan up. The second press shifts it one further equal step up.

7. Click Reset again to return to the opening view. Click Zoom in twice.
   - Expected: the cloth patch, circles and floor spacing all grow together around the centre of the canvas, making the items in view noticeably larger. Items near an edge may move out of view as they spread. The panel controls stay above the canvas.

8. Click Zoom out three times.
   - Expected: the first two presses shrink the scene back to about its opening size. The third makes it noticeably smaller than the opening view, with the items still gathered around the canvas centre and the controls unchanged.
