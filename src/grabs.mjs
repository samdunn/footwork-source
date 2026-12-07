import { createTrick, strike, down } from './rig.mjs';
import { ease, grip, halfWidth, V } from './shape.mjs';
import { ollie } from './ollie.mjs';

export const hold = 406,
  letGo = 523;
// A deck-local target keeps the thumb on top and the fingertips under
// the rail even when the nose is still rising. +Z is the toe edge.
export function handAt(ms, edge) {
  const reach = ease(240, hold, ms) * (1 - ease(letGo, 688, ms));
  const curl = ease(338, hold, ms) * (1 - ease(letGo, 583, ms));
  const x = -edge * (4 + (edge > 0 ? 6 : 13) * (1 - reach));
  const z = halfWidth(x);
  return {
    edge,
    reach,
    curl,
    pos: V(x, grip(x, z) + 42 * (1 - reach), edge * (z + 8 * (1 - curl) + 5 * (1 - reach))),
    opacity: ease(238, 314, ms) * (1 - ease(602, 685, ms)),
  };
}
function grab(edge) {
  const indy = edge > 0;
  return createTrick({
    name: indy ? 'Indy' : 'Melon',
    grab: edge,
    direction: 'slide',
    guides: ollie.guides,
    stages: [
      [0, 'Setup', 'Set up for an ollie. Keep your weight centered between your feet.'],
      [strike, 'Pop', 'Pop the tail and bring your knees up toward your chest.'],
      [
        452,
        'Grab',
        indy
          ? 'Reach between your knees with your back hand. Curl your fingers under the toe edge.'
          : 'Reach around your front knee with your front hand. Grip the heel edge between your feet.',
      ],
      [580, 'Let go', 'Open your fingers and lift your hand away as you extend your legs.'],
      [down, 'Land', 'Keep both feet over the bolts and bend your knees on impact.'],
    ],
    starts: [0, 130, 340, letGo, 695],
    orientation: ollie.orientation,
    pitchKeys: [
      ...ollie.pitchKeys.filter((k) => k[0] <= 275),
      [355, indy ? 24 : 19],
      [hold, indy ? 12 : 5],
      [465, indy ? 6 : -4],
      [letGo, indy ? 2 : -6],
      [612, -1],
      [down, 0],
    ],
    tuck: [
      [155, 0],
      [strike, 3],
      [327, 12],
      [427, indy ? 24 : 27],
      [letGo, 20],
      [640, 4],
      [down, 0],
    ],
    back: [
      ...ollie.back.filter((k) => k[0] <= 300),
      [352, -26, -1, -9, 12, -13, 1, 1],
      [hold, -23, -0.5, -7, 4, -5, 0, 0],
      [letGo, -23, 0, -6, 1, -2, 0, 0],
      ...ollie.back.filter((k) => k[0] >= 652),
    ],
    front: [
      ...ollie.front.filter((k) => k[0] <= 275),
      [350, 27, 0, 12, 12, -32, 0, 2],
      [hold, 25, 0, 11, 4, -9, 0, 0],
      [letGo, 24, 0, 10, 0, 1, 0, 0],
      ...ollie.front.filter((k) => k[0] >= 650),
    ],
    contacts: [
      [325, 1, 80, 0.5],
      [hold + 16, 0, 82, 0.58],
    ],
  });
}
export const indy = grab(1),
  melon = grab(-1);
