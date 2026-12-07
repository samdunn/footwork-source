// Centimeters. The nose points along X, up is Y, toes face positive Z.
import * as T from 'three';
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rad = Math.PI / 180;
export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// Wheelbase on a deck is measured between the inner mounting holes.
// The truck axles sit outboard of the centers of the bolt patterns.
export const deckRadius = (8.25 * 2.54) / 2,
  boltOffset = (2.125 * 2.54) / 2,
  truckCenter = (14.25 * 2.54) / 2 + boltOffset,
  axle = 22.7,
  wheelR = 2.85,
  ride = 8.5,
  ply = 1.08;
export const halfWidth = (x) => {
  const round = x > 0 ? 11.4 : 10.1;
  const u = Math.max(0, (Math.abs(x) - (40 - round)) / round);
  return deckRadius * Math.sqrt(Math.max(0, 1 - u * u));
};
export const grip = (x, z) => {
  // Integrated smoothstep gives each pocket a tangent transition from
  // the flat mounting bed into the straight section of the kick.
  const d = Math.max(0, Math.abs(x) - (x > 0 ? 24 : 24.6));
  const run = 6;
  const u = Math.min(1, d / run);
  const rise = Math.tan((x > 0 ? 20 : 19) * rad) * (d < run ? run * u ** 3 * (1 - u / 2) : d - run / 2);
  // Dished rails taper into the kicks. Leave flat seats for the baseplates.
  const v = Math.abs(z) / deckRadius;
  const bed = ease(13, 18, Math.abs(x)) * (1 - ease(24, 29, Math.abs(x)));
  const rails = 1.2 * (0.58 * v ** 2 + 0.42 * v ** 4) * (1 - bed * (1 - ease(2.9, 7.5, Math.abs(z))));
  return rise + rails * (1 - 0.75 * ease(23.5, 37, Math.abs(x)));
};

// Monotone cubic interpolation keeps toe, heel and motion extrema on their keys.
export function curve(keys, t, k = 1) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] < t) i++;
  const a = keys[i],
    b = keys[i + 1],
    h = b[0] - a[0],
    s = clamp((t - a[0]) / h);
  const slope = (l, r) => (r[k] - l[k]) / (r[0] - l[0]);
  const middle = (u, v) => (u * v <= 0 ? 0 : (2 * u * v) / (u + v));
  const d = slope(a, b),
    m = i ? middle(slope(keys[i - 1], a), d) : d;
  const n = i + 2 < keys.length ? middle(d, slope(b, keys[i + 2])) : d;
  return mix(a[k], b[k], s * s * (3 - 2 * s)) + h * s * (1 - s) * (m * (1 - s) - n * s);
}
export const shoeProfile = [
  // Z, width radius, crown height, toe spring
  [-14, 0, 6, 0.48],
  [-13.65, 1.95, 8.5, 0.28],
  [-12, 3.85, 9.2, 0.13],
  [-9, 4.62, 9, 0.04],
  [-6, 4.7, 8.85, 0],
  [-3, 4.65, 9.25, 0],
  [0, 4.96, 8.35, 0],
  [3, 5.34, 6.93, 0],
  [6, 5.64, 5.95, 0.04],
  [9, 5.43, 5.42, 0.14],
  [11, 4.86, 4.9, 0.31],
  [13, 3.12, 4.05, 0.56],
  [13.85, 1.24, 3.17, 0.76],
  [14, 0, 2.94, 0.79],
];
export const width = (z) => curve(shoeProfile, z);
export const spring = (z) => curve(shoeProfile, z, 3);
export const offset = (z, side) => -side * 0.48 * Math.sin(((z + 14) * Math.PI) / 28) * ease(0, 10, z);
