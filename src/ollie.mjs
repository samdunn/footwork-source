import { createTrick, strike, down, peakAngle } from './rig.mjs';

const slide = 275,
  pocket = 325,
  level = 495;
const stages = [
  [0, 'Setup', 'Front foot behind the bolts, ball of your back foot on the tail.'],
  [strike, 'Pop', 'Jump, snap the tail down and lift your front knee.'],
  [slide, 'Slide', 'Slide the outside of your front shoe up the grip toward the nose.'],
  [level, 'Level', 'Lift your back knee and guide the nose forward to level the board.'],
  [down, 'Land', 'Keep both feet over the bolts and bend your knees as the wheels touch down.'],
];
// Approximate side-view landmarks, with frame 158 at the tail strike.
// The board keeps rotating nose-up after the rear wheels leave the ground.
const pitchKeys = [
  [strike, peakAngle],
  [235, 40],
  [slide, 44],
  [pocket, 40],
  [365, 32],
  [410, 20],
  [455, 7.5],
  [level, 0],
  [535, -2.4],
  [603, -1.1],
  [down, 0],
];

// Bank while the nose is still rising. Keep the outer edge on the grip
// through the pocket, then open the ankle as the knee drives forward.
const front = [
  [0, 7.2, -0.8, 9, 0, 0, 0, 0],
  [107, 7.2, -0.8, 9, 0, 0, 0, 0],
  [143, 8.6, -0.6, 10, 8, -23, 0, 3],
  [178, 12.6, -0.2, 12, 16, -45, 0, 7],
  [strike, 17.6, 0.3, 14, 22, -61, 0, 7],
  [slide, 24.3, 0.9, 13, 20, -66, 0, 4],
  [pocket, 27.2, 1.1, 11, 15, -59, 0, 2],
  [365, 28.2, 1, 9, 10, -43, 0, 1],
  [410, 28, 0.8, 7, 5, -23, 0, 0],
  [455, 26.9, 0.5, 5, 1, -6, 0, 0],
  [level, 25.7, 0.2, 7, 0, 1, 0, 0],
  [564, 24.1, 0, 8, 0, 2, 0, 0],
  [650, 22.8, 0, 8, 0, 1, 0, 0],
  [down, 22.8, 0, 8, 3, 0, 0, 3],
  [775, 22.8, 0, 8, 0, 0, 0, 0],
  [850, 22.8, 0, 8, 0, 0, 0, 0],
];
// Let the tail rebound into the space under the back foot. Keep this
// gap small throughout the ascent, unlike the clearance for a flip.
const back = [
  [0, -32.2, -3.6, -5, 0, -15, 0, 0],
  [103, -32.2, -3.6, -5, 0, -15, 0, 0],
  [147, -32.2, -3.6, -6, 10, -16, 0, 8],
  [186, -32, -3.7, -7, 24, -19, 0, 15],
  [strike, -31.5, -3.9, -8, 29, -23, 2.3, 6],
  [255, -30.6, -4.1, -10, 27, -26, 5.6, 2],
  [300, -29.8, -4, -11, 22, -28, 4.3, 0],
  [353, -29, -3.6, -10, 18, -26, 2.8, 0],
  [415, -27.1, -2, -8, 11, -18, 1.7, 0],
  [460, -25.6, -1, -6, 5, -11, 0.6, 1],
  [level, -24.6, -0.6, -5, 2, -7, 0, 1],
  [575, -23.1, -0.4, -4, 0, -3, 0, 0],
  [652, -22.6, -0.4, -4, 0, -1, 0, 0],
  [down, -22.6, -0.4, -4, 3, -1, 0, 3],
  [780, -22.6, -0.4, -4, 0, -1, 0, 0],
  [850, -22.6, -0.4, -4, 0, -1, 0, 0],
];

export const ollie = createTrick({
  name: 'Ollie',
  direction: 'slide',
  stages,
  starts: [0, 122, 232, 345, 704],
  guides: ['Back foot on tail', 'Behind the bolts'],
  pitchKeys,
  // The rear shoe follows a much lower arc than on the flip tricks.
  // Keep both hips closer to the board until the tail rises.
  tuck: [
    [150, 0],
    [strike, 2.5],
    [333, 6.5],
    [420, 5],
    [530, 0],
  ],
  orientation: () => ({ yaw: 0 }),
  front,
  back,
  contacts: [
    [pocket, 1, 95, 0.6],
    [level, 0, 86, 0.65],
  ],
});
