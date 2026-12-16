// Seeded randomness for the world simulation.

/** Create a deterministic generator from a numeric seed. Its `next()` returns values in `[0, 1)`. */
export function createRng(seed) {
  if (!Number.isFinite(seed)) throw new Error("rng seed must be a finite number");
  let state = seed >>> 0;
  return {
    /** Return the next deterministic value in `[0, 1)`. */
    next() {
      state = (state + 0x6d2b79f5) | 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}
