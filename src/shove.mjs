import { createTrick, strike, down, peakAngle } from './rig.mjs';
import { rad, curve } from './shape.mjs';

const scoop = 178,
  catchAt = 565,
  rearCatch = 608;
const stages = [
  [0, 'Setup', 'Put your back toes over the tail edge and your front foot just behind the bolts.'],
  [scoop, 'Scoop', 'Curl your back toes around the tail and sweep it toward your heels.'],
  [strike, 'Pop', 'Snap the tail down as you jump. Lift the front foot clear.'],
  [383, 'Spin', 'Keep your shoulders steady and let the board turn 180° beneath you.'],
  [catchAt, 'Catch', 'Stop the spin with your front foot, then settle your back foot over the bolts.'],
  [down, 'Land', 'Bend your knees as all four wheels touch down.'],
];
const pitchKeys = [
  [strike, peakAngle],
  [233, peakAngle + 0.8],
  [293, 16],
  [358, 4],
  [445, 0.5],
  [540, -2],
  [catchAt, -1.6],
  [down, 0],
];
const turn = [
  [0, 0],
  [scoop, 0],
  [strike, -9],
  [263, -33],
  [383, -90],
  [510, -155],
  [541, -171],
  [catchAt, -180],
  [down, -180],
];
function orientation(t) {
  const spin = curve(turn, t) * rad;
  return { spin, yaw: spin };
}
// Feet stay in the rider's frame while the original nose passes toeside.
// Time, X, Z, heading, toe down, bank, lift, forefoot flex.
const back = [
  [0, -32.6, 0.6, -6, 0, -16, 0, 0],
  [98, -32.6, 0.6, -6, 0, -16, 0, 0],
  [150, -32.5, 1.5, -5, 13, -17, 0, 12],
  [scoop, -32.2, 0.4, -7, 24, -19, 0, 17],
  [202, -31.4, -3.1, -12, 30, -22, 2.4, 11],
  [strike, -30.9, -6, -17, 32, -24, 6, 5],
  [250, -29.7, -13.4, -25, 32, -25, 15, 0],
  [305, -29, -18, -29, 30, -19, 22, 0],
  [368, -28.8, -16, -23, 27, -12, 24, 0],
  [432, -27.3, -11.4, -17, 18, -8, 22, 0],
  [500, -25, -5.3, -10, 10, -5, 16.5, 0],
  [catchAt, -23.1, -1.1, -6, 6, -3, 7, 1],
  [rearCatch, -22.2, 0, -5, 3, -1, 0, 3],
  [671, -22.2, 0, -5, 0, -1, 0, 0],
  [down, -22.2, 0, -5, 3, -1, 0, 3],
  [766, -22.2, 0, -5, 0, -1, 0, 0],
  [850, -22.2, 0, -5, 0, -1, 0, 0],
];
const front = [
  [0, 14.5, -0.7, 10, 0, 0, 0, 0],
  [99, 14.5, -0.7, 10, 0, 0, 0, 0],
  [151, 15, -0.5, 11, 4, -6, 0, 3],
  [scoop, 15.9, 0, 13, 8, -13, 2, 4],
  [strike, 17.8, 1.2, 16, 12, -21, 6.6, 2],
  [258, 19.8, 3.1, 20, 16, -23, 10.5, 0],
  [321, 21.2, 5, 21, 12, -14, 14.5, 0],
  [384, 21.9, 6.4, 19, 5, -6, 15.2, 0],
  [450, 22.4, 5.5, 15, -2, -2, 12.6, 0],
  [517, 22.6, 1.8, 11, -1, 1, 7.4, 0],
  [catchAt, 22.4, 0, 9, 2, 1, 0, 2],
  [610, 22.4, 0, 9, 0, 1, 0, 0],
  [down, 22.4, 0, 9, 3, 1, 0, 3],
  [765, 22.4, 0, 9, 0, 1, 0, 0],
  [850, 22.4, 0, 9, 0, 1, 0, 0],
];

export const shove = createTrick({
  toeGuide: 0,
  direction: 'scoop',
  name: 'Pop Shove-it',
  stages,
  starts: [0, 125, 197, 257, 546, 704],
  guides: ['Toes over the edge', 'Behind the bolts'],
  pitchKeys,
  orientation,
  front,
  back,
  contacts: [
    [scoop, 0, 94, 1],
    [catchAt, 1, 110, 0.9],
    [rearCatch, 0, 80, 0.56],
  ],
});
