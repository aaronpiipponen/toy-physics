1. Open the playground in a browser window sized to 960 by 540, with no reduced-motion preference.
   Expected: all controls appear in their resting state with the ordinary panel surface colour and a visible border.

2. Move the pointer over an unpressed control, for example Reset, without pressing it.
   Expected: the control's background lightens and its border becomes lighter, so you can tell it is under the pointer. Its neighbours do not move and its size is unchanged.

3. Press and hold the pointer on that control, then release.
   Expected: while held, the control takes the accent colour with dark text; on release it runs its action (Reset rebuilds the scene). The control's rectangle does not shift or resize during any state.

4. Pause the simulation so the button shows Play, then hover it.
   Expected: the pressed accent appearance stays in place while hovered and does not revert to the ordinary hover shade. While hovering, its pressed state remains obvious.

5. Move the pointer over the remaining controls in the panel, including any tools, toggles and scenario controls present.
   Expected: each unpressed control responds the same way on hover, and each pressed control keeps its accent appearance. No control appears inert or fails to react.

6. Resize the browser to 390 by 844 and tap an unpressed control once.
   Expected: the tap gives a visible accent response and triggers the control's action, and the layout does not shift afterwards.
