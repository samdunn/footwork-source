import { axle, curve, ease, mix, ply, rad, ride, wheelR } from './shape.mjs';
import { createTrick, strike } from './rig.mjs';
import { ollie } from './ollie.mjs';

export const railHeight = 18,
  railRadius = 2.5;
export const contact = 654,
  release = 1125,
  landing = 1430;
const restY = railHeight + ply;

// Both examples approach on the heel side. The board travels along X,
// so the matching end of the board turns toward negative Z in each case.
function slide(lip) {
  const side = lip ? -1 : 1;
  const cross = lip ? 457 : 397;
  const pitchAtCross = lip ? -2 : 15;
  const yawKeys = [
    [0, 0],
    [lip ? 300 : 200, 0],
    [lip ? 369 : 292, lip ? 10 : 17],
    [cross, 45],
    [lip ? 563 : 533, 81],
    [contact, 90],
    [release, 90],
    [1200, 76],
    [1305, 29],
    [1395, 0],
    [landing, 0],
  ];
  // The Cross stop is the instant the moving axle center passes above the bar.
  const crossZ =
    -side *
    Math.SQRT1_2 *
    (side * axle * Math.cos(pitchAtCross * rad) + (ride - wheelR) * Math.sin(pitchAtCross * rad));
  const approach = [
    [0, -28],
    [lip ? 292 : 209, -28],
    [cross, crossZ],
    [contact - 28, 0],
    [release, 0],
  ];
  const railAt = (t) => ({
    end: 7 + (release - t) * 0.245,
    z: curve(approach, t) - 14 * ease(release + 45, landing, t),
  });
  return createTrick({
    name: lip ? 'Lipslide' : 'Boardslide',
    rail: { side, cross, railAt },
    direction: 'rail',
    duration: 1600,
    land: landing,
    guides: ollie.guides,
    stages: [
      [0, 'Setup', 'Roll almost parallel to the rail with it behind your heels. Set up for an ollie.'],
      [
        strike,
        'Pop',
        lip
          ? 'Pop straight up. Pull your back knee high so the rear wheels clear the rail.'
          : 'Pop toward the rail and guide the nose toward your heels.',
      ],
      [
        cross,
        'Cross',
        lip
          ? 'Sweep the tail over the rail. Keep the front truck on the near side.'
          : 'Lead with your front foot. Carry the front truck across and keep the back truck near you.',
      ],
      [
        contact,
        'Slide',
        'Set the middle of the deck on the rail. Keep your knees soft and your weight between your feet.',
      ],
      [
        release,
        'Out',
        lip
          ? 'Lift off the end and bring the tail back in line with your path.'
          : 'Lift off the end and guide the nose back into line.',
      ],
      [
        landing,
        'Land',
        'Set down all four wheels with your feet over the bolts. Bend your knees and roll away.',
      ],
    ],
    starts: [0, 120, lip ? 330 : 290, contact - 62, release - 61, landing - 37],
    pitchKeys: [
      ...ollie.pitchKeys.filter(([t]) => t <= 275),
      [345, lip ? 29 : 31],
      [cross, pitchAtCross],
      [548, lip ? -3 : 2],
      [contact, 0],
      [release, 0],
      [1220, lip ? -2 : 3],
      [1345, 1],
      [landing, 0],
      [1600, 0],
    ],
    orientation: (t) => ({ yaw: side * rad * curve(yawKeys, t) }),
    support(t, pos) {
      // Land on the deck's underside, then hop just clear of the end.
      if (t <= strike) return;
      if (t < contact) {
        pos.y =
          mix(ollieStart, restY, (t - strike) / (contact - strike)) +
          0.0004905 * (t - strike) * (contact - t);
      } else if (t <= release) pos.y = restY;
      else if (t < landing)
        pos.y =
          mix(restY, ride, (t - release) / (landing - release)) + 0.0004905 * (t - release) * (landing - t);
      else pos.y = ride;
    },
    body: [
      [0, 85, 0, -36, 0],
      [111, 65, 0, -48, -side * 9],
      [strike, 86, -3, -21, side * (lip ? 3 : 13)],
      [338, 108, -2, -34, side * 16],
      [445, 115, 1, -36, side * 12],
      [550, 106, 0, -31, side * 2],
      [contact, 88, 0, -30, -side * 8],
      [735, 75, 0, -38, -side * 12],
      [893, 84, 0, -32, -side * 13],
      [1045, 78, 0, -38, -side * 17],
      [release, 88, 0, -28, -side * 23],
      [1250, 97, 1, -26, -side * 16],
      [1370, 90, 1, -28, -side * 4],
      [landing, 84, 0, -29, 0],
      [1515, 67, 0, -45, 0],
      [1600, 76, 0, -36, 0],
    ],
    front: [
      ...ollie.front.filter(([t]) => t <= 275),
      [337, lip ? 25 : 27, lip ? 1 : -1.6, lip ? 7 : 18, 12, -43, 0, 3],
      [cross, lip ? 22.5 : 26, lip ? 0.9 : -1.8, lip ? 5 : 16, lip ? 2 : 7, lip ? -3 : -18, 0, 1],
      [550, 22.7, 0, 9, 0, 0, 0, 0],
      [contact, 22.7, 0, 9, 4, 0, 0, 4],
      [756, 22.7, 0, 9, 0, 0, 0, 0],
      [1050, 22.7, 0, 9, 0, 0, 0, 0],
      [release, 22.7, 0, 9, 5, 0, 0, 4],
      [1265, 22.7, 0, 9, 0, 0, 0, 0],
      [landing, 22.7, 0, 9, 3, 0, 0, 3],
      [1600, 22.7, 0, 9, 0, 0, 0, 0],
    ],
    back: [
      ...ollie.back.filter(([t]) => t <= 255),
      [310, -29, lip ? -4.6 : -2, -11, 21, -26, lip ? 6 : 4, 1],
      [376, lip ? -26 : -27, lip ? -2.6 : -1, -9, 11, -16, lip ? 2.4 : 2, 1],
      [445, -24, lip ? -1.6 : -0.4, lip ? -14 : -6, 4, -5, 0, 1],
      [550, -22.7, 0, -6, 0, 0, 0, 0],
      [contact, -22.7, 0, -6, 4, 0, 0, 4],
      [756, -22.7, 0, -6, 0, 0, 0, 0],
      [1050, -22.7, 0, -6, 0, 0, 0, 0],
      [release, -22.7, 0, -6, 5, 0, 0, 4],
      [1265, -22.7, 0, -6, 0, 0, 0, 0],
      [landing, -22.7, 0, -6, 3, 0, 0, 3],
      [1600, -22.7, 0, -6, 0, 0, 0, 0],
    ],
    contacts: [
      [325, 1, 82, 0.55],
      [490, 0, 90, 0.55],
    ],
  });
}
const ollieStart = ollie.poseAt(strike).deck.pos.y;
export const boardslide = slide(false),
  lipslide = slide(true);
