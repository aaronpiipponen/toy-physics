# Reset rebuilds the selected preset - steps

1. Open the physics playground page. Choose **Cloth drape** and let the animation run until the tick is clearly above zero, then press **Reset**.
   - Expected: the canvas shows the 12 by 8 cloth patch back at its starting position. The tick returns to zero and starts advancing. The readout shows bodies 0, particles 96, constraints 172, and **Preset** still shows Cloth drape.

2. Choose **Ball rain** and let it run until several circles have dropped and the tick is well above zero. Press **Reset**.
   - Expected: the 24 circles are back at their starting positions across the upper canvas. The tick returns to zero and advances. **Preset** still shows Ball rain.

3. Choose **Stress** and let the tick advance, then press **Reset**.
   - Expected: the dense field of circles is rebuilt from its starting arrangement. The tick returns to zero and advances, bodies stays 2000, and **Preset** still shows Stress.

4. Choose **Rope drop**, let the tick advance, press **Pause** (the button reads **Play**) and note the tick value. Press **Reset**.
   - Expected: the rope's starting chain is rebuilt at tick zero and the scene stays paused: the tick stays at 0 and the button still reads **Play**. The readout shows bodies 0, particles 14, constraints 13. Press **Play** and confirm the chain starts moving and the tick advances.
