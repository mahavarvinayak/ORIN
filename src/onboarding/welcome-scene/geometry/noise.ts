/** Deterministic noise for the welcome scene: the same seed always draws the same field. */

export interface FbmOptions {
  seed: number;
  octaves?: number;
  lacunarity?: number;
  gain?: number;
}

/** A 32-bit PRNG (mulberry32): one seed, one repeatable stream of numbers in [0, 1). */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a lattice point to [0, 1): the value noise's fixed corner values. */
function latticeValue(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), h | 1);
  h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
  return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Smoothed value noise at a continuous point, in [0, 1). */
export function valueNoise2D(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const top = mix(latticeValue(x0, y0, seed), latticeValue(x0 + 1, y0, seed), tx);
  const bottom = mix(latticeValue(x0, y0 + 1, seed), latticeValue(x0 + 1, y0 + 1, seed), tx);
  return mix(top, bottom, ty);
}

/** Fractal Brownian motion: octaves of value noise, each finer and quieter, normalised to [0, 1]. */
export function fbm2D(x: number, y: number, options: FbmOptions): number {
  const octaves = Math.max(1, Math.floor(options.octaves ?? 4));
  const lacunarity = options.lacunarity ?? 2;
  const gain = options.gain ?? 0.5;
  let amplitude = 1;
  let frequency = 1;
  let sum = 0;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    sum += valueNoise2D(x * frequency, y * frequency, options.seed + octave * 1013) * amplitude;
    total += amplitude;
    amplitude *= gain;
    frequency *= lacunarity;
  }
  return total === 0 ? 0 : sum / total;
}
