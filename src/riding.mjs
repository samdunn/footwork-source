import { createTrick } from './rig.mjs';
import { curve, rad } from './shape.mjs';

// Body keys: time, hip height, fore/aft shift, depth, turn relative to board.
// Pivot clips keep the rear wheels down. Only the returning front truck ripples.
function balance(clip) {
  const { yaw, pitchKeys } = clip;
  return createTrick({
    rideOn: { pivot: true },
    guides: ['On the tail', 'Over front bolts'],
    orientation: (t) => ({ yaw: rad * curve(yaw, t) }),
    back: pitchKeys.map(([t, a]) => [t, -31, -2, -6, a * 0.56, -14 - a * 0.5, 0, a * 0.38]),
    front: pitchKeys.map(([t, a]) => [t, 19, 0, 14, a * 0.2, -a * 0.6, 0, 0]),
    // Lead a pivot with the hips, then let the board catch up.
    body: pitchKeys.map(([t, a]) => [
      t,
      79 - a * 0.35,
      -3 - 1.33 * a,
      -26,
      curve(yaw, t + 135) - curve(yaw, t),
    ]),
    ...clip,
  });
}
export const manual = balance({
  name: 'Manual',
  direction: 'balance',
  duration: 1700,
  stages: [
    [0, 'Setup', 'Roll with your back foot on the tail and your front foot over the bolts.'],
    [355, 'Lift', 'Shift your hips over the rear truck until the front wheels lift.'],
    [860, 'Hold', 'Keep your knees soft. Make small ankle adjustments to keep the tail clear.'],
    [1490, 'Set down', 'Ease your weight forward to set the front wheels down gently.'],
  ],
  starts: [0, 200, 495, 1280],
  pitchKeys: [
    [0, 0],
    [180, 0],
    [355, 7],
    [510, 12],
    [725, 9.8],
    [940, 11.3],
    [1160, 10],
    [1270, 10.4],
    [1490, 0],
    [1700, 0],
  ],
  yaw: [
    [0, 0],
    [1700, 0],
  ],
  touchdowns: [1490],
});
export const kickturn = balance({
  name: 'Kickturn',
  direction: 'pivot',
  duration: 1100,
  stages: [
    [0, 'Setup', 'Roll slowly with your back foot on the tail. Look where you want to turn.'],
    [310, 'Lift', 'Press the tail lightly to clear the front wheels.'],
    [540, 'Turn', 'Open your shoulders and guide the nose toward your heels.'],
    [870, 'Set down', 'Center your weight as the front wheels touch down in the new direction.'],
  ],
  starts: [0, 155, 380, 765],
  pitchKeys: [
    [0, 0],
    [145, 0],
    [310, 7],
    [475, 9.5],
    [680, 7.5],
    [870, 0],
    [1100, 0],
  ],
  yaw: [
    [0, 0],
    [255, 0],
    [415, 9],
    [565, 24],
    [750, 37],
    [840, 38],
    [1100, 38],
  ],
  touchdowns: [870],
});
export const ticTac = balance({
  name: 'Tic Tac',
  direction: 'pivot',
  duration: 1480,
  stages: [
    [0, 'Setup', 'Rest your back foot on the tail. Keep your knees loose.'],
    [365, 'Tic', 'Lift the front wheels just enough to swing the nose toward your toes.'],
    [650, 'Tap', 'Briefly set the front wheels down and change direction.'],
    [990, 'Tac', 'Lift again and swing the nose back toward your heels.'],
    [1290, 'Roll', 'Set the wheels down softly and repeat with small turns.'],
  ],
  starts: [0, 125, 590, 765, 1220],
  pitchKeys: [
    [0, 0],
    [130, 0],
    [355, 6.3],
    [485, 5],
    [650, 0],
    [715, 0],
    [955, 7],
    [1090, 5],
    [1290, 0],
    [1480, 0],
  ],
  yaw: [
    [0, 0],
    [190, 0],
    [355, -10],
    [580, -23],
    [760, -23],
    [990, 0],
    [1220, 22],
    [1480, 22],
  ],
  touchdowns: [650, 1290],
});
const flat = {
  rideOn: {},
  pitchKeys: [
    [0, 0],
    [1, 0],
  ],
  orientation: () => ({ yaw: 0 }),
};
export const hippie = createTrick({
  ...flat,
  name: 'Hippie Jump',
  direction: 'hop',
  duration: 1000,
  guides: ['Rear bolts', 'Front bolts'],
  stages: [
    [0, 'Setup', 'Roll slowly with both feet across the bolts.'],
    [205, 'Bend', 'Bend both knees evenly and stay centered over the deck.'],
    [485, 'Jump', 'Lift both feet straight up together. Keep all four wheels rolling.'],
    [685, 'Land', 'Bring both feet back over the bolts and bend your knees.'],
  ],
  starts: [0, 80, 300, 650],
  body: [
    [0, 81, 0, -27, 0],
    [205, 65, 0, -40, 0],
    [315, 83, 0, -24, 0],
    [490, 98, 0, -32, 0],
    [685, 83, 0, -23, 0],
    [815, 65, 0, -40, 0],
    [1000, 78, 0, -29, 0],
  ],
  ...Object.fromEntries(
    [-1, 1].map((side) => [
      side > 0 ? 'front' : 'back',
      [
        [0, 0, 0],
        [205, 0, 0],
        [310, 0, 9],
        [385, 12, 13],
        [490, 19, 6],
        [588, 14, 4],
        [685, 0, 5],
        [790, 0, 0],
        [1000, 0, 0],
      ].map(([t, lift, toe]) => [t, 21 * side, 0, side > 0 ? 12 : -4, toe, 0, lift, lift ? 0 : toe]),
    ]),
  ),
  contacts: [
    [685, 0, 98, 0.8],
    [685, 1, 98, 0.8],
  ],
});

// A stride specifies minimum sole height above the pavement and a blend
// weight. Cross the rail in the air before changing the support surface.
export const push = createTrick({
  ...flat,
  name: 'Push',
  direction: 'push',
  duration: 1380,
  guides: ['On the ground', 'Point forward'],
  stages: [
    [0, 'Setup', 'Point your front foot toward the nose over the front bolts. Stand beside it.'],
    [295, 'Push', 'Bend your front knee and sweep your back foot along the ground.'],
    [635, 'Lift', 'Finish on your toes, then lift your pushing foot clear of the wheels.'],
    [960, 'Step on', 'Turn your back foot sideways and place it across the rear bolts.'],
    [1210, 'Pivot', 'Pivot your front heel around the ball of your foot into riding stance.'],
  ],
  starts: [0, 110, 535, 810, 1020],
  front: [
    [0, 15, 0, 81, 0, 0, 0, 0],
    [370, 15, 0, 81, 3, 0, 0, 3],
    [955, 15, 0, 81, 0, 0, 0, 0],
    [1080, 16.5, -3, 53, 11, 0, 0, 10],
    [1210, 20.7, -5.1, 15, 6, 0, 0, 6],
    [1380, 20.7, -4, 15, 0, 0, 0, 0],
  ],
  back: [
    [0, 8, 23, 88, 0, 0, 0, 0],
    [145, 5, 23, 88, 0, 0, 0, 0],
    [320, -13, 23, 87, 4, 0, 0, 4],
    [495, -40, 22, 83, 24, 0, 0, 17],
    [570, -45, 22, 79, 32, 0, 4, 10],
    [675, -36, 21, 60, 26, -4, 10, 3],
    [820, -27, 12, 19, 9, -4, 6, 1],
    [960, -22, 0, -3, 2, -1, 0, 2],
    [1050, -22, 0, -3, 0, 0, 0, 0],
    [1380, -22, 0, -3, 0, 0, 0, 0],
  ],
  stride: [
    [0, 0, 1],
    [495, 0, 1],
    [570, 4, 1],
    [680, 16, 1],
    [755, 19, 1],
    [830, 16, 1],
    [920, 11, 0],
    [1380, 0, 0],
  ],
  body: [
    [0, 83, -3, 5, 73],
    [300, 76, -7, 4, 75],
    [550, 77, -9, 1, 71],
    [740, 81, -7, -4, 54],
    [960, 76, 2, -19, 25],
    [1230, 79, 0, -29, 0],
    [1380, 79, 0, -29, 0],
  ],
  contacts: [[960, 0, 95, 0.9]],
});
export const brake = createTrick({
  ...flat,
  name: 'Foot Brake',
  direction: 'brake',
  duration: 1460,
  guides: ['Rear bolts', 'Front bolts'],
  stages: [
    [0, 'Setup', 'Start at walking speed on smooth, level ground.'],
    [330, 'Pivot', 'Point your front foot toward the nose and balance over that leg.'],
    [605, 'Reach', 'Lift your back foot clear of the deck and lower it beside you.'],
    [850, 'Drag', 'Brush the ground heel first. Add pressure gradually with the sole.'],
    [1260, 'Stop', 'Keep your weight on the front leg until the board stops.'],
  ],
  starts: [0, 120, 425, 745, 1140],
  front: [
    [0, 20, -3, 16, 0, 0, 0, 0],
    [135, 20, -3, 16, 5, 0, 0, 5],
    [240, 17, -1, 54, 12, 0, 0, 10],
    [330, 15, 0, 81, 0, 0, 0, 0],
    [1460, 15, 0, 81, 0, 0, 0, 0],
  ],
  back: [
    [0, -22, 0, -4, 0, 0, 0, 0],
    [260, -22, 0, -4, 0, 0, 0, 0],
    [400, -21, 2, 12, 6, 0, 5, 2],
    [530, -15, 16, 57, 3, 0, 10, 0],
    [605, -9, 23, 78, -4, 0, 8, 0],
    [760, -5, 23, 86, -8, 0, 0, 0],
    [850, -6, 23, 86, -5, 0, 0, 0],
    [1090, -8, 23, 86, 0, 0, 0, 0],
    [1460, -8, 23, 86, 0, 0, 0, 0],
  ],
  stride: [
    [0, 0, 0],
    [405, 15, 0],
    [505, 19, 1],
    [605, 13, 1],
    [760, 0, 1],
    [1460, 0, 1],
  ],
  body: [
    [0, 78, 0, -29, 0],
    [250, 74, 4, -17, 30],
    [425, 82, -3, -3, 65],
    [670, 81, -3, 2, 75],
    [905, 78, -5, 3, 75],
    [1260, 82, -4, 5, 77],
    [1460, 84, -3, 5, 77],
  ],
});

// Lean comes from ankle pressure. The two hangers steer in opposite
// directions and stay upright as the deck banks from edge to edge.
export const carve = createTrick({
  ...flat,
  name: 'Carve',
  direction: 'lean',
  duration: 2150,
  guides: ['Rear bolts', 'Front bolts'],
  stages: [
    [0, 'Setup', 'Roll with soft knees and both feet across the bolts.'],
    [475, 'Toes', 'Press gently through both forefeet to turn toward your toes.'],
    [1025, 'Center', 'Ease off the toe edge. Feel the deck return to level.'],
    [1520, 'Heels', 'Shift pressure to both heels to curve the other way.'],
    [1990, 'Roll', 'Relax your ankles and let the board straighten out.'],
  ],
  starts: [0, 170, 875, 1180, 1830],
  orientation(t) {
    const lean =
      rad *
      curve(
        [
          [0, 0],
          [140, 0],
          [475, 8],
          [690, 7],
          [1025, 0],
          [1520, -8],
          [1690, -7],
          [1990, 0],
          [2150, 0],
        ],
        t,
      );
    const yaw =
      rad *
      curve(
        [
          [0, 0],
          [140, 0],
          [475, -9],
          [690, -18],
          [1025, -24],
          [1520, -12],
          [1690, -5],
          [1990, 0],
          [2150, 0],
        ],
        t,
      );
    return { yaw, lean };
  },
  front: [
    [0, 21, 0, 14, 0, 0, 0, 0],
    [2150, 21, 0, 14, 0, 0, 0, 0],
  ],
  back: [
    [0, -21, 0, -4, 0, 0, 0, 0],
    [2150, -21, 0, -4, 0, 0, 0, 0],
  ],
  body: [
    [0, 81, 0, -25, 0],
    [475, 78, 0, -10, -4],
    [1025, 81, 0, -25, 0],
    [1520, 75, 0, -39, 4],
    [1990, 81, 0, -25, 0],
    [2150, 81, 0, -25, 0],
  ],
});
