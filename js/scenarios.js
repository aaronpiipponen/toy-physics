// Named preset builds for the seeded opening scene.
import { createOpeningState } from "./world.js";

export const PRESETS = [
  {
    name: "Opening",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      createOpeningState(world);
    },
  },
];
