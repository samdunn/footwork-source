import { createTrick, strike, peakAngle } from './rig.mjs';
import { rad, curve, axle, ride, wheelR, mix, ease } from './shape.mjs';

// In these two examples the original nose wheels touch first. Finish
// the last few degrees about that axle, keeping its midpoint stationary.
function halfTurn(sign) {
  const fs = sign > 0;
  const cross = fs ? 454 : 387,
    touch = fs ? 634 : 657,
    flat = fs ? 730 : 720;
  const turn = [
    [0, 0],
    [140, 0],
    [strike, fs ? 7 : 11],
    [305, fs ? 32 : 51],
    [cross, 90],
    [535, fs ? 115 : 132],
    [touch, fs ? 148 : 158],
    [flat, 180],
    [850, 180],
  ];
  const tilt = fs ? -14 : -10;
  const finish = fs ? 360 : 388;
  return createTrick({
    name: fs ? 'Frontside 180' : 'Backside 180',
    turn: sign,
    direction: 'turn',
    guides: ['On the tail', 'Behind the bolts'],
    stages: [
      [0, 'Setup', 'Set up for an ollie. Wind your shoulders slightly against the turn.'],
      [
        strike,
        'Pop',
        fs
          ? 'Open your shoulders toward the nose as you pop the tail.'
          : 'Look over your front shoulder and turn your back toward the nose as you pop.',
      ],
      [
        cross,
        'Turn',
        fs
          ? 'Guide the nose toward your heels and lift your back knee.'
          : 'Draw the nose toward your toes. Let your back knee follow the turn.',
      ],
      [touch, 'Pivot', 'In this version the nose wheels land first. Swing the raised tail around.'],
      [flat, 'Land', 'Set down the other truck, bend both knees and roll away switch.'],
    ],
    starts: [0, 125, 286, touch - 64, flat - 12],
    pitchKeys: [
      [strike, peakAngle],
      [fs ? 263 : 288, fs ? 42 : 44],
      [finish, fs ? 21 : 26],
      [fs ? 452 : 488, 0],
      [555, tilt * 0.52],
      [touch, tilt],
      [flat, 0],
      [850, 0],
    ],
    orientation: (t) => ({ yaw: sign * rad * curve(turn, t) }),
    support(t, pos, pitch, yaw) {
      const radius = axle * Math.cos(pitch) + (ride - wheelR) * Math.sin(pitch);
      const weight = ease(470, touch, t);
      pos.x = mix(pos.x, -axle - radius * Math.cos(yaw), weight);
      pos.z = weight * radius * Math.sin(yaw);
      // End free flight at first wheel contact, then roll over the nose.
      if (t > strike) {
        const h = (a) => wheelR - axle * Math.sin(a) + (ride - wheelR) * Math.cos(a);
        const initial = h(-peakAngle * rad);
        const f = Math.min(1, (t - strike) / (touch - strike));
        pos.y =
          t >= touch ? h(pitch) : mix(initial, h(tilt * rad), f) + 0.0004905 * (t - strike) * (touch - t);
      }
    },
    landingHits: [
      { time: touch, duration: 135, x: -axle, z: 0, yaw: sign * rad * (fs ? 148 : 158), halfLength: 8.45 },
      { time: flat, duration: 850 - flat, x: axle, z: 0, halfLength: 8.45 },
    ],
    body: [
      [0, 84, 0, -35, 0],
      [110, 65, -3, -47, -sign * 14],
      [strike, 86, -4, -21, sign * 19],
      [325, 104, 0, -31, sign * 24],
      [445, 111, 2, -39, sign * 16],
      [552, 101, 6, -32, sign * 13],
      [touch, 85, 10, -26, sign * 9],
      [flat, 76, 4, -37, 0],
      [785, 67, 0, -46, 0],
      [850, 74, 0, -39, 0],
    ],
    front: [
      [0, 10, -sign * 1.4, 10 + sign * 5, 0, 0, 0, 0],
      [110, 10, -sign * 1.4, 10 + sign * 5, 0, 0, 0, 0],
      [172, 14, -sign * 1.7, 13 + sign * 7, 15, -37, 0, 6],
      [strike, 18, -sign * 2, 14 + sign * 9, 19, -55, 0, 7],
      [282, 24, -sign * 2.4, 13 + sign * 10, 17, -59, 0, 4],
      [finish, 27, -sign * 1.7, 11 + sign * 8, 10, -35, 0, 2],
      [fs ? 452 : 488, 25, -sign, 9 + sign * 5, 2, -4, 0, 0],
      [560, 24, -sign * 0.6, 8, 0, 2, 0, 0],
      [touch, 23, 0, 7, 4, 3, 0, 4],
      [flat, 22, 0, 7, 2, 0, 0, 2],
      [850, 22, 0, 7, 0, 0, 0, 0],
    ],
    back: [
      [0, -32, -3 + sign * 1.2, -5, 0, -15, 0, 0],
      [108, -32, -3 + sign * 1.2, -5, 0, -15, 0, 0],
      [175, -32, -3, -6, 20, -17, 0, 14],
      [strike, -31, -3, -7, 29, -21, 2, 7],
      [fs ? 266 : 279, -29, sign * 1.7 - 2, sign * 8 - 7, 24, -26, fs ? 6 : 7, 2],
      [finish, -26, sign * 1.4 - 1, sign * 7 - 6, 10, -13, 0, 1],
      [495, -24, sign * 1.1, -4, 2, -4, 0, 0],
      [touch, -23, sign, -5, 6, -3, 0, 3],
      [flat, -22.5, 0, -5, 4, 0, 0, 4],
      [850, -22.5, 0, -5, 0, 0, 0, 0],
    ],
    contacts: [
      [308, 1, 82, 0.58],
      [finish + 5, 0, 86, 0.65],
      [touch, 1, 78, 0.5],
    ],
  });
}
export const frontside = halfTurn(1);
export const backside = halfTurn(-1);

// A small hop keeps the deck low. The tail never strikes the pavement.
const rotation = [
  [0, 0],
  [195, 0],
  [245, -12],
  [310, -46],
  [375, -90],
  [458, -145],
  [560, -180],
  [850, -180],
];
export const shuvit = createTrick({
  name: 'Shove-it',
  direction: 'sweep',
  toeGuide: 0,
  guides: ['Toes over the edge', 'Near the bolts'],
  stages: [
    [0, 'Setup', 'Curl your back toes over the edge where the tail starts to rise.'],
    [205, 'Scoop', 'Hop lightly and sweep the tail toward your heels without striking the ground.'],
    [375, 'Spin', 'Keep your shoulders still and let the nose swing toward your toes.'],
    [560, 'Catch', 'Stop the rotation with your front foot and bring your back foot in.'],
    [645, 'Land', 'Set both feet over the bolts and soften your knees.'],
  ],
  starts: [0, 132, 268, 520, 634],
  rideOn: {
    air: [
      [0, 0],
      [230, 0],
      [307, 3.7],
      [407, 5.8],
      [525, 3.4],
      [645, 0],
      [850, 0],
    ],
  },
  pitchKeys: [
    [0, 0],
    [134, 0],
    [234, 5],
    [330, 1.5],
    [400, 0],
    [850, 0],
  ],
  orientation(t) {
    const spin = rad * curve(rotation, t);
    return { yaw: spin, spin };
  },
  body: [
    [0, 79, 0, -29, 0],
    [125, 67, 0, -40, 0],
    [243, 81, 0, -26, 0],
    [390, 94, 0, -25, 0],
    [540, 82, 0, -28, 0],
    [645, 76, 0, -32, 0],
    [739, 64, 0, -40, 0],
    [850, 75, 0, -32, 0],
  ],
  back: [
    [0, -29, 1, -5, 0, -11, 0, 0],
    [146, -29, 2, -5, 10, -13, 0, 8],
    [205, -29, 0, -8, 20, -15, 0, 12],
    [259, -28, -9, -14, 22, -16, 6, 6],
    [337, -26, -16, -19, 15, -10, 12, 0],
    [405, -25, -14, -16, 10, -5, 13, 0],
    [505, -23, -6, -9, 6, -3, 9, 0],
    [560, -22, -2, -5, 5, 0, 4, 0],
    [612, -21, 0, -4, 2, 0, 0, 2],
    [680, -21, 0, -4, 0, 0, 0, 0],
    [850, -21, 0, -4, 0, 0, 0, 0],
  ],
  front: [
    [0, 16, 0, 11, 0, 0, 0, 0],
    [160, 16, 0, 11, 4, -3, 0, 4],
    [212, 17, 1, 12, 8, -6, 3, 4],
    [295, 18, 2, 14, 8, -7, 7, 1],
    [379, 19, 3, 13, 4, -4, 9, 0],
    [478, 20, 1, 11, 2, 0, 6, 0],
    [560, 21, 0, 10, 2, 0, 0, 2],
    [636, 21, 0, 10, 0, 0, 0, 0],
    [850, 21, 0, 10, 0, 0, 0, 0],
  ],
  contacts: [
    [205, 0, 85, 0.75],
    [560, 1, 85, 0.85],
    [612, 0, 75, 0.6],
  ],
  impacts: [-axle, axle].map((x) => ({ time: 645, duration: 150, x, z: 0, halfLength: 8.45 })),
});
