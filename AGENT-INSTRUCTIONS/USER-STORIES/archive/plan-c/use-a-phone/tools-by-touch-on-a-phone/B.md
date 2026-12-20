# B: Tools by touch on a phone

1. Open the playground at the address given for this run in a phone-size viewport about 390 by 844 pixels, using touch input if the browser offers it. Look at the Readout, the Tools section and the canvas.
   Expected: the page fits the screen width with no horizontal scroll. The Readout shows 3 bodies, 60 particles and 104 constraints, with the tick climbing. Drag, Add body, Add cloth and Erase are all on screen and tappable.

2. Tap Add body, then tap an empty spot near the middle of the canvas.
   Expected: a new round body appears under the fingertip and starts falling. The bodies counter rises from 3 to 4.

3. Tap Drag, then touch and hold one of the round bodies and slide the finger across the canvas, then lift the finger.
   Expected: a contrasting ring appears around the body while the finger is down and the body is pulled toward the fingertip as it moves. When the finger lifts, the ring disappears and the body carries on as a free falling body.

4. Tap Add cloth, then tap an empty spot in the upper part of the canvas away from the existing cloth and the bodies.
   Expected: a new small pinned cloth patch appears at the fingertip with its top row fixed in place and its lower rows hanging and swaying. The particles counter rises from 60 to 84 and the constraints counter rises from 104 to 142.

5. Tap Erase, then tap any round body on the canvas.
   Expected: that body disappears and the bodies counter drops from 4 to 3.

6. With Erase still active, tap one of the lower dots of the cloth patch you added. Then tap Erase again to clear the tool.
   Expected: the tapped dot disappears, the particles counter drops from 84 to 83, and the constraints counter drops because the lines attached to that dot are gone. Erase is now cleared.

7. With no tool selected, touch an empty part of the canvas and slide the finger up and down as if to scroll the page, then lift the finger.
   Expected: the page does not scroll or bounce, does not zoom, and the scene stays in place. The viewport and layout stay as they were, with no horizontal scroll and nothing erased.

8. Tap Reset in the Scenarios section.
   Expected: the opening scene returns and the Readout shows 3 bodies, 60 particles and 104 constraints.
