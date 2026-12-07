import { createTrick, strike, down, peakAngle, flipAngle } from './rig.mjs';
import { rad, curve } from './shape.mjs';
const release = 250,
  catchAt = 592,
  frontCatch = 627;
const stages = [
  [0, 'Setup', 'Angle your front foot toward the nose, just behind the bolts.'],
  [strike, 'Pop', 'Snap the tail down as you jump. Let the nose rise.'],
  [release, 'Flick', 'Slide the outside of your front shoe off the corner of the nose.'],
  [(release + catchAt) / 2, 'Flip', 'Keep both feet clear until the grip comes back into view.'],
  [catchAt, 'Catch', 'Catch the grip with your back foot, then bring your front foot in.'],
  [down, 'Land', 'Set both feet over the trucks and bend your knees as you land.'],
];
const pitchKeys = [
  [strike, peakAngle],
  [232, peakAngle + 3],
  [release, 35],
  [355, 26],
  [433, 17],
  [520, 10],
  [catchAt, 5],
  [672, 1.3],
  [down, 0],
];
function orientation(t) {
  const roll = -flipAngle(t, release, catchAt);
  const yaw =
    rad *
    curve(
      [
        [0, 0],
        [185, 0],
        [300, -2.7],
        [425, 1.9],
        [550, 1],
        [down, 0],
      ],
      t,
    );
  return { yaw, roll };
}
// Time, X, Z, heading, toe down, bank, lift (cm), forefoot flex (degrees).
// The front ankle rolls before impact. The rear heel rises over the ball
// of the foot, then the foot pulls clear while the tail finishes its arc.
const back = [
  [0, -32.9, -3.9, -6, 0, -12, 0, 0],
  [94, -32.9, -3.9, -6, 0, -12, 0, 0],
  [148, -32.9, -3.9, -6, 11, -13, 0, 10],
  [170, -32.7, -3.9, -7, 20, -15, 0, 17],
  [195, -32.3, -3.7, -9, 26, -17, 2.3, 11],
  [215, -31.4, -3.3, -10, 29, -18, 5.4, 5],
  [250, -29.6, -2.3, -11, 32, -22, 12, 1],
  [310, -27.7, -1, -12, 30, -20, 20, 0],
  [385, -27, -0.2, -10, 24, -15, 24, 0],
  [450, -26.3, 0.3, -8, 17, -11, 23, 0],
  [517, -24.2, 0.4, -6, 9, -6, 15, 1],
  [565, -23, 0, -5, 4, -4, 5, 2],
  [catchAt, -23, 0, -5, 2, -3, 0, 2],
  [620, -23, 0, -5, 0, -1, 0, 0],
  [690, -23, 0, -5, 3, -1, 0, 3],
  [712, -23, 0, -5, 4, -1, 0, 4],
  [767, -23, 0, -5, 0, -1, 0, 0],
  [850, -23, 0, -5, 0, -1, 0, 0],
];
const front = [
  [0, 12.8, -5.1, 25, 0, 0, 0, 0],
  [76, 12.8, -5.1, 25, 0, 0, 0, 0],
  [122, 13.3, -5.2, 26, 6, -12, 0, 4],
  [162, 16.4, -6.3, 32, 17, -32, 0, 8],
  [205, 20.7, -8.8, 40, 23, -42, 0, 11],
  [226, 23.4, -10.6, 46, 28, -42, 0, 14],
  [release, 26.6, -13.3, 52, 32, -36, 0, 12],
  [282, 31.1, -16.1, 62, 46, -30, 7.3, 4],
  [324, 35.3, -16.2, 69, 38, -29, 12.6, 0],
  [364, 36.3, -13, 65, 12, -33, 14.7, 0],
  [433, 33.6, -8.4, 49, -8, -32, 17, 0],
  [510, 28.7, -5.1, 30, -9, -18, 16, 0],
  [570, 24.8, -2, 17, -3, -6, 10, 0],
  [592, 23.6, -1, 13, 0, -3, 6, 1],
  [frontCatch, 22.4, -0.4, 9, 3, 0, 0, 3],
  [666, 22.4, -0.4, 9, 0, 1, 0, 0],
  [712, 22.4, -0.4, 9, 2, 1, 0, 2],
  [753, 22.4, -0.4, 9, 0, 1, 0, 0],
  [850, 22.4, -0.4, 9, 0, 1, 0, 0],
];

export const kickflip = createTrick({
  direction: 'toe',
  name: 'Kickflip',
  stages,
  starts: [0, 123, 235, 303, 572, 704],
  guides: ['Back foot across the tail', 'Heel off the edge'],
  pitchKeys,
  orientation,
  front,
  back,
  contacts: [
    [release, 1, 95, 1],
    [catchAt, 0, 110, 0.9],
    [frontCatch, 1, 80, 0.56],
  ],
});
