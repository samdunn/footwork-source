import { createTrick, strike } from './rig.mjs';
import { axle, ride, wheelR, ease, mix } from './shape.mjs';
import { ollie } from './ollie.mjs';

// Board-following coordinates. A narrow raised cap leaves room for the
// far wheels over the white block. The hanger's central radius is 1.27 cm.
export const capHeight = 17,
  capWidth = 4.6,
  blockHeight = 14.3;
export const lock = 610,
  release = 1120,
  land = 1420;
export function ledgeAt(t) {
  return {
    end: 32 + (release - t) * 0.2,
    z: -25 * (1 - ease(330, 533, t) + ease(1170, 1345, t)),
  };
}
export function hangerHeight(pitch, side) {
  return capHeight + 1.27 + (ride - wheelR) * Math.cos(pitch) - side * axle * Math.sin(pitch);
}
function grind(name, side, angle, cue) {
  const bias = side * 14;
  const stance = (front) => {
    const track = front ? ollie.front : ollie.back;
    const x = front ? (side === 1 ? 28 : 21) : side === -1 ? -30 : -22;
    const bank = front ? (side === 1 ? 12 : 0) : side === -1 ? -15 : -1;
    const yaw = front ? 10 : -6;
    return [
      ...track.filter((k) => k[0] <= 415),
      [515, x, 0, yaw, 2, bank, 0, 1],
      [lock, x, 0, yaw, 3, bank, 0, 3],
      [725, x, 0, yaw, 0, bank, 0, 0],
      [1000, x, 0, yaw, 0, bank, 0, 0],
      [release, x, 0, yaw, 5, bank, 0, 4],
      [1255, front ? 22 : -23, 0, yaw, 0, 0, 0, 0],
      [land, front ? 22 : -23, 0, yaw, 3, 0, 0, 3],
      [1580, front ? 22 : -23, 0, yaw, 0, 0, 0, 0],
    ];
  };
  return createTrick({
    name,
    grind: { side },
    duration: 1580,
    land,
    direction: 'slide',
    stages: [
      [0, 'Setup', 'Roll parallel to the ledge, close enough to ollie sideways onto the edge.'],
      [strike, 'Pop', 'Pop an ollie and bring both trucks above the edge.'],
      [lock, 'Lock', cue],
      [release, 'Lift', 'Unweight the trucks, lift clear of the edge and level the board.'],
      [land, 'Land', 'Set the wheels down with your feet over the bolts and bend your knees.'],
    ],
    starts: [0, 125, 455, 1030, 1390],
    guides: ollie.guides,
    pitchKeys: [
      ...ollie.pitchKeys.filter((k) => k[0] <= 410),
      [515, angle * 0.8 + 2],
      [lock, angle],
      [747, angle * 0.93],
      [890, angle * 1.06],
      [1035, angle * 0.97],
      [release, angle],
      [1210, angle * 0.45 + 3],
      [1310, 1],
      [land, 0],
      [1580, 0],
    ],
    orientation: ollie.orientation,
    support(t, pos, pitch) {
      if (t < 420) return;
      const h = hangerHeight(pitch, side);
      // Approach on a falling arc. After release, rise enough for the
      // wheels to pass back over the cap before dropping to the floor.
      if (t < lock) {
        const f = (t - 420) / (lock - 420);
        pos.y = mix(pos.y, h + 0.15 * (lock - t), f);
      } else if (t <= release) pos.y = h;
      else if (t < land) {
        const lift = hangerHeight((angle * Math.PI) / 180, side);
        pos.y = mix(lift, ride, (t - release) / (land - release)) + 0.0004905 * (t - release) * (land - t);
      } else pos.y = ride;
    },
    front: stance(true),
    back: stance(false),
    body: [
      [0, 86, 0, -38, 0],
      [108, 67, 0, -52, 0],
      [strike, 86, -3, -22, 0],
      [335, 109, -2, -38, 0],
      [440, 117, 0, -39, 0],
      [lock, 94, bias, -27, 0],
      [695, 84, bias, -34, 0],
      [850, 92, bias, -27, 0],
      [1020, 85, bias, -34, 0],
      [release, 96, bias * 0.75, -25, 0],
      [1240, 104, 1, -33, 0],
      [land, 86, 0, -28, 0],
      [1498, 68, 0, -47, 0],
      [1580, 77, 0, -39, 0],
    ],
    contacts: [
      [325, 1, 90, 0.58],
      ...[0, 1].filter((i) => !side || side === i * 2 - 1).map((i) => [lock, i, 120, 0.65]),
    ],
  });
}
export const fifty = grind(
  '50-50',
  0,
  0,
  'Set both trucks on the edge together. Stay centered with the deck level.',
);
export const five = grind(
  '5-0',
  -1,
  11,
  'Set the back truck on the edge. Stay over it with the nose lifted and the tail clear.',
);
export const nose = grind(
  'Nosegrind',
  1,
  -9,
  'Guide the front truck onto the edge. Balance over it with the back wheels raised.',
);
