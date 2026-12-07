import { V, ease } from './shape.mjs';

// Cubic strokes are specified in centimeters in the rider frame. Their
// offsets leave the contact patch uncovered, even at the instant of release.
const moves = {
  toe: [
    [15, -5, 8],
    [21, -6, 8],
    [25, -1, 3],
    [30, 2, -3],
  ],
  heel: [
    [11, 1, -6],
    [20, 3, -4],
    [21, 5, 5],
    [22, 6, 13],
  ],
  scoop: [
    [-6, 1, 9],
    [-15, -4, 5],
    [-16, 1, -5],
    [-10, 6, -14],
  ],
};
export function makeDirections(svg) {
  const [outline, ink] = svg.querySelectorAll('path');
  const curve = V();
  return (ms, trick, feet, deck, camera, goofy, el, w, h) => {
    const [action, catchHit] = trick.gripHits;
    const since = ms - action?.time;
    const catching = ms - catchHit?.time;
    let anchor,
      points,
      opacity = 0;
    const kind = trick.direction;
    const beat = (a, b, c, d) => ease(a, b, ms) * (1 - ease(c, d, ms));
    const vertical = 1 - ease(35, 60, el);
    if (kind === 'rail') {
      const { side, cross } = trick.rail;
      // Both entering trucks move heelward. Draw the arc on the end
      // that actually crosses the bar, in the board's rotating frame.
      anchor = deck.pos;
      points = [
        [side * 31, 6, 15],
        [side * 41, 6, 12],
        [side * 43, 6, 0],
        [side * 37, 6, -13],
      ];
      opacity = beat(cross - 140, cross - 60, cross + 30, cross + 122) * ease(6, 26, el);
    } else if (kind === 'lean') {
      const side = ms < 1025 ? 1 : -1;
      anchor = deck.pos;
      points = [
        [32, 0, side * 15],
        [29, 0, side * 25],
        [18, 0, side * 29],
        [5, 0, side * 27],
      ];
      opacity = (beat(205, 400, 675, 900) + beat(1190, 1410, 1660, 1860)) * ease(10, 33, el);
    } else if (kind === 'pivot' || kind === 'turn') {
      // Follow the moving nose. The arc reverses on the second tic tac.
      const tic = trick.touchdowns?.length === 2;
      const sign = trick.turn || (tic && ms < 680 ? -1 : 1);
      const arc =
        kind === 'turn'
          ? beat(210, 305, 545, 655)
          : tic
            ? beat(175, 280, 468, 610) + beat(765, 885, 1110, 1240)
            : beat(245, 350, 645, 810);
      anchor = deck.pos;
      points = [
        [35, 5, sign * 20],
        [43, 5, sign * 15],
        [46, 5, 0],
        [42, 5, -sign * 13],
      ];
      opacity = arc * ease(7, 28, el);
    } else if (kind === 'balance' || kind === 'hop' || kind === 'brake') {
      anchor = kind === 'balance' ? deck.pos : feet[0].pos;
      if (kind === 'balance') {
        points = [
          [27, 0, 14],
          [38, 1, 15],
          [42, 9, 14],
          [40, 17, 14],
        ];
        opacity = beat(160, 310, 540, 720) * vertical;
      } else if (kind === 'brake') {
        points = [
          [-19, 17, 0],
          [-23, 10, 0],
          [-21, 4, 0],
          [-17, 1, 0],
        ];
        opacity = beat(445, 560, 760, 860) * vertical;
      } else {
        points = [
          [-13, -8, 1],
          [-18, -3, 1],
          [-17, 4, 1],
          [-13, 10, 1],
        ];
        opacity = beat(260, 355, 479, 567) * vertical;
      }
    } else if (kind === 'push') {
      anchor = feet[0].pos;
      points = [
        [12, 3, 10],
        [6, 0, 13],
        [-6, 0, 13],
        [-13, 3, 10],
      ];
      opacity = beat(105, 215, 390, 530) * ease(4, 23, el);
    } else if (trick.direction === 'slide') {
      if (ms < 355) {
        // Follow the slope of the grip, leading up to the outside of the shoe.
        // Project the same stroke in Side, Angle and Top.
        anchor = deck.pos;
        const x = feet[1].local.x;
        points = [
          [x - 28, 8, -16],
          [x - 21, 13, -19],
          [x - 14, 12, -19],
          [x - 8, 10, -16],
        ];
        opacity = ease(152, 208, ms) * (1 - ease(300, 355, ms));
      } else if (!trick.grab) {
        // As the lead ankle opens, show the tail coming UP to the back
        // foot. A vertical cue would be ambiguous from overhead.
        anchor = V(-40, 4, 0).applyQuaternion(deck.rot).add(deck.pos);
        points = [
          [-1, -9, 0],
          [-9, -6, 0],
          [-8, 2, 0],
          [-3, 6, 0],
        ];
        opacity = ease(355, 412, ms) * (1 - ease(495, 545, ms)) * (1 - ease(32, 58, el));
      }
    } else if (since >= -85 && since < 86) {
      anchor = feet[action.index].pos;
      points = moves[kind === 'sweep' ? 'scoop' : kind];
      opacity = ease(-85, -25, since) * (1 - ease(23, 86, since));
    } else if ((kind === 'scoop' || kind === 'sweep') && el > 38 && ms > 291 && ms < 488) {
      // Viewed from above, the nose passes toward the toes, then the tail.
      anchor = deck.pos;
      points = [
        [27, 0, 18],
        [20, 0, 35],
        [4, 0, 39],
        [-11, 0, 30],
      ];
      opacity = ease(291, 355, ms) * (1 - ease(409, 488, ms)) * ease(38, 66, el);
    } else if (catching >= -95 && catching < 35 && el < 58) {
      const side = catchHit.index ? 1 : -1;
      anchor = feet[catchHit.index].pos;
      points = [
        [side * 14, 18, 1],
        [side * 17, 13, 2],
        [side * 14, 6, 3],
        [side * 9, 3, 3],
      ];
      opacity = ease(-95, -48, catching) * (1 - ease(1, 35, catching)) * (1 - ease(31, 58, el));
    }
    if (!opacity || !points || el < -8) {
      svg.style.opacity = '0';
      return;
    }
    const pts = points.map(([x, y, z]) => {
      curve.set(x, y, z);
      if (
        (kind === 'slide' && anchor === deck.pos) ||
        kind === 'rail' ||
        kind === 'turn' ||
        kind === 'pivot' ||
        kind === 'lean'
      )
        curve.applyQuaternion(deck.rot);
      curve.add(anchor).project(camera);
      return [((1 + (goofy ? -1 : 1) * curve.x) * w) / 2, ((1 - curve.y) * h) / 2];
    });
    const [a, b, c, d] = pts;
    const length = Math.hypot(d[0] - a[0], d[1] - a[1]);
    const size = Math.min(18, Math.max(9, w * 0.016), length * 0.24);
    const angle = Math.atan2(d[1] - c[1], d[0] - c[0]);
    const wing = (r, t) => [d[0] - size * r * Math.cos(angle + t), d[1] - size * r * Math.sin(angle + t)];
    const path =
      'M' +
      a +
      ' C' +
      b +
      ' ' +
      c +
      ' ' +
      d +
      ' M' +
      wing(1, -0.51) +
      ' Q' +
      wing(0.61, -0.32) +
      ' ' +
      d +
      ' Q' +
      wing(0.49, 0.67) +
      ' ' +
      wing(0.94, 0.56);
    outline.setAttribute('d', path);
    ink.setAttribute('d', path);
    const room = Math.min(...pts.map(([x, y]) => Math.min(x, w - x, y, h - y)));
    svg.style.opacity = String(0.62 * opacity * ease(10, 35, length) * ease(-6, 9, room));
  };
}
