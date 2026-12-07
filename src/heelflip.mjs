import { createTrick, strike, down, peakAngle, flipAngle } from './rig.mjs';
import { rad, curve } from './shape.mjs';

const release = 278,
  catchAt = 612,
  frontCatch = 644;
const stages = [
  [0, 'Setup', 'Set your front foot just behind the bolts with your toes over the edge.'],
  [strike, 'Pop', 'Snap the tail and slide the outside of your front shoe up the grip.'],
  [release, 'Flick', 'Lift your toes and brush your heel off the toe-side corner of the nose.'],
  [
    (release + catchAt) / 2,
    'Flip',
    'Reach past the nose, then draw your front knee back over the board.',
  ],
  [catchAt, 'Catch', 'Catch the grip with your back foot as your front foot comes back in.'],
  [down, 'Land', 'Settle over the bolts and bend your knees as the wheels touch down.'],
];
const pitchKeys = [
  [strike, peakAngle],
  [240, peakAngle + 2.5],
  [release, 35],
  [352, 27],
  [445, 14],
  [530, 7],
  [catchAt, 2.3],
  [down, 0],
];
const heading = [
  [0, 0],
  [180, 0],
  [305, 3.3],
  [413, -1.8],
  [591, -0.6],
  [down, 0],
];
function orientation(t) {
  return { yaw: rad * curve(heading, t), roll: flipAngle(t, release, catchAt) };
}
// In the side view, the back foot comes up close to the tail, then tucks
// toward the middle of the board while the front heel extends outward.
const back = [
  [0, -32.4, -3.2, -5, 0, -16, 0, 0],
  [100, -32.4, -3.2, -5, 0, -16, 0, 0],
  [150, -32.3, -3.2, -6, 12, -17, 0, 10],
  [175, -32.2, -3.2, -7, 21, -17, 0, 17],
  [200, -31.9, -3.4, -9, 28, -20, 2.8, 10],
  [strike, -31.5, -3.7, -11, 30, -21, 5.2, 5],
  [249, -30.4, -4.5, -14, 32, -22, 12.3, 1],
  [305, -30.1, -5.1, -17, 29, -20, 20.7, 0],
  [363, -30.3, -4.6, -18, 25, -17, 25, 0],
  [436, -28, -3.4, -14, 19, -12, 24, 0],
  [518, -24.4, -1.1, -7, 9, -6, 17, 0],
  [579, -22.5, -0.5, -4, 4, -3, 6, 2],
  [catchAt, -22.5, -0.5, -4, 2, -2, 0, 2],
  [655, -22.5, -0.5, -4, 0, -1, 0, 0],
  [down, -22.5, -0.5, -4, 4, -1, 0, 4],
  [773, -22.5, -0.5, -4, 0, -1, 0, 0],
  [850, -22.5, -0.5, -4, 0, -1, 0, 0],
];
// Toe-side setup, bank onto the outside of the shoe, then dorsiflex.
// The heel sweeps through the pocket well before the toe turns outward.
const front = [
  [0, 14.6, 2.2, 5, 0, 0, 0, 0],
  [93, 14.6, 2.2, 5, 0, 0, 0, 0],
  [143, 15.3, 2.8, 4, 5, -13, 0, 4],
  [185, 17.4, 4.6, 0, 10, -29, 0, 7],
  [strike, 20.7, 7.1, -5, 8, -39, 0, 5],
  [243, 24.4, 11.4, -9, -1, -42, 0, 1],
  [release, 29.3, 18.6, -11, -19, -31, 0, 0],
  [308, 34.5, 24, -5, -28, -22, 6.3, 0],
  [346, 40.8, 27.5, 18, -35, -16, 12.7, 0],
  [385, 43.2, 27.8, 39, -32, -13, 16.1, 0],
  [445, 38, 21.7, 37, -20, -10, 18.6, 0],
  [513, 29.3, 12.6, 23, -7, -7, 17, 0],
  [573, 24.6, 5.1, 15, 2, -3, 11.7, 0],
  [catchAt, 22.8, 1.9, 10, 4, -1, 6, 1],
  [frontCatch, 22.2, 0.3, 8, 2, 0, 0, 2],
  [678, 22.2, 0.3, 8, 0, 0, 0, 0],
  [down, 22.2, 0.3, 8, 2, 0, 0, 2],
  [756, 22.2, 0.3, 8, 0, 0, 0, 0],
  [850, 22.2, 0.3, 8, 0, 0, 0, 0],
];
export const heelflip = createTrick({
  toeGuide: 1,
  direction: 'heel',
  name: 'Heelflip',
  stages,
  starts: [0, 123, 243, 308, 592, 704],
  guides: ['Back foot on tail', 'Toes over the edge'],
  pitchKeys,
  orientation,
  front,
  back,
  contacts: [
    [release, 1, 103, 1],
    [catchAt, 0, 95, 0.9],
    [frontCatch, 1, 68, 0.55],
  ],
});
