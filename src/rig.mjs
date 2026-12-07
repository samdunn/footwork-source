import * as T from 'three';
import {
  V,
  rad,
  grip,
  ply,
  wheelR,
  ride,
  axle,
  halfWidth,
  ease,
  curve,
  mix,
  width,
  offset,
  spring,
  clamp,
} from './shape.mjs';

export const duration = 850;
export const strike = 215,
  down = 712;
const pivotHeight = (a) => wheelR + axle * Math.sin(a) + (ride - wheelR) * Math.cos(a);
const tailHeight = (a) => pivotHeight(a) - 40 * Math.sin(a) + (grip(-40, 0) - ply) * Math.cos(a);
let lo = 0,
  hi = Math.PI / 3;
for (let i = 0; i < 36; i++) {
  const mid = (lo + hi) / 2;
  if (tailHeight(mid) > 0) lo = mid;
  else hi = mid;
}
const strikeAngle = lo;
export const peakAngle = strikeAngle / rad;
const flight = (down - strike) / 1000;
// A compressed tail strike is followed by free flight under gravity.
const startY = pivotHeight(strikeAngle);
const jumpVelocity = (ride - startY) / flight + 490.5 * flight;
export function flipAngle(t, release, catchAt) {
  const u = clamp((t - release) / (catchAt - release));
  // Ramp the angular velocity only at release and interception. An unwrapped
  // roll avoids the shortest-path quaternion interpolation of 0 to 360.
  const ramp = 0.085;
  const lead = (f) => (f < ramp ? (f * f) / (2 * ramp) : f - ramp / 2);
  return 2 * Math.PI * (u <= 0.5 ? lead(u) / (1 - ramp) : 1 - lead(1 - u) / (1 - ramp));
}

function deckPose(t, { pitchKeys, orientation, rideOn, support }) {
  const pop = clamp((t - 104) / (strike - 104));
  const pitch = !rideOn && t < strike ? strikeAngle * pop * pop * (2 - pop) : curve(pitchKeys, t) * rad;
  const air = clamp((t - strike) / 1000, 0, flight);
  const y = rideOn
    ? pivotHeight(pitch) + (rideOn.air ? curve(rideOn.air, t) : 0)
    : t < strike
      ? pivotHeight(pitch)
      : startY + jumpVelocity * air - 490.5 * air * air;
  let x =
    t < strike
      ? axle * (Math.cos(pitch) - 1) - (ride - wheelR) * Math.sin(pitch)
      : (axle * (Math.cos(strikeAngle) - 1) - (ride - wheelR) * Math.sin(strikeAngle)) *
        (1 - ease(strike, down, t));

  const { yaw, roll = 0, spin = 0, lean = 0 } = orientation(t);
  const pitched = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, pitch, 'YZX'));
  const rot = pitched.clone().multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), roll + lean));
  // The shoe frame follows pitch but cancels spin under the rider.
  const basis = lean ? rot.clone() : pitched.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -spin));
  let z = 0;
  if (rideOn) {
    // During a kickturn the rear axle stays fixed while the nose swings.
    const radius = axle * Math.cos(pitch) - (ride - wheelR) * Math.sin(pitch);
    x = rideOn.pivot ? radius * Math.cos(yaw) - axle : 0;
    z = rideOn.pivot ? -radius * Math.sin(yaw) : 0;
  }
  const pos = V(x, y, z);
  support?.(t, pos, pitch, yaw);
  return { pos, rot, basis, pitch, roll, yaw, spin, lean };
}

// Local hanger rotation, shared with the four wheel contact shadows.
export function truckRotation(side, lean) {
  return new T.Quaternion().setFromEuler(new T.Euler(-lean, -side * lean * 0.82, 0, 'XYZ'));
}

// Same weighted metatarsal joint as the vertex shader. The heel and
// ankle stay in the parent frame. Contact follows the deformed rubber.
export function bendSole(p, flex) {
  if (!flex || p.z <= 3) return p;
  const a = flex * ease(3, 8, p.z),
    c = Math.cos(a),
    s = Math.sin(a);
  const y = p.y - 1,
    z = p.z - 5.5;
  return p.set(p.x, 1 + c * y + s * z, 5.5 + c * z - s * y);
}
// Fit the plantar surface to the highest actual contact on the compound
// concave. The same samples serve the diagnostics in the motion tests.
export function outsole(side) {
  const pts = [];
  for (let i = -27; i <= 27; i++) {
    const z = i * 0.5;
    for (const f of [-0.93, -0.75, -0.5, 0, 0.5, 0.75, 0.93]) {
      pts.push(V(offset(z, side) + width(z) * f, spring(z) + (Math.abs(f) > 0.9 ? 0.07 : 0), z));
    }
  }
  return pts;
}
const soles = [outsole(-1), outsole(1)];
function shoe(t, side, deck, track, tuck, clip) {
  const c = Math.cos(deck.spin),
    s = Math.sin(deck.spin);
  const key = (i) => curve(track, t, i);
  const x = key(1),
    z = key(2),
    yaw = key(3) * rad,
    toe = key(4) * rad,
    bank = key(5) * rad,
    flex = key(7) * rad;
  const q = new T.Quaternion().setFromEuler(new T.Euler(toe, yaw, bank, 'YXZ'));
  const stride = side < 0 && clip.stride;
  let ground = -Infinity;
  let floor = -Infinity;
  const pt = V();
  const lift = key(6);
  if (lift < 10 || stride)
    for (const sample of soles[side > 0 ? 1 : 0]) {
      bendSole(pt.copy(sample), flex).applyQuaternion(q);
      if (stride) ground = Math.max(ground, -pt.y);
      const dx = c * (pt.x + x) - s * (pt.z + z),
        dz = s * (pt.x + x) + c * (pt.z + z);
      if (Math.abs(dx) < 41) {
        const outside = Math.max(0, Math.abs(dx) - 40, Math.abs(dz) - halfWidth(dx));
        floor = Math.max(floor, grip(dx, dz) - pt.y - 1.6 * outside);
      }
    }
  // Continue along the tangent at the nose after the toe leaves the edge.
  const free = side > 0 ? 3.1 : 2.6;
  const lock = 1 - ease(3, 10, lift);
  const local = V(x, mix(free, Number.isFinite(floor) ? floor : free, lock) + lift, z);
  // The pushing shoe changes support surfaces only after it clears the rail.
  if (stride) {
    const weight = curve(stride, t, 2);
    local.y = mix(local.y, ground + curve(stride, t) - ride, weight);
  }
  const pos = local.clone().applyQuaternion(deck.basis).add(deck.pos);
  const rot = deck.basis.clone().multiply(q);
  const ankle = V(0, 6.55, -7.7).applyQuaternion(rot).add(pos);
  const height = curve(
    [
      [0, 86],
      [108, 67],
      [215, 90],
      [339, 116],
      [439, 126],
      [557, 117],
      [down, 90],
      [790, 68],
      [850, 73],
    ],
    t,
  );
  const depth = curve(
    [
      [0, -38],
      [108, -52],
      [215, -22],
      [328, -38],
      [439, -44],
      [557, -41],
      [down, -34],
      [790, -52],
      [850, -47],
    ],
    t,
  );
  const yawBody = deck.yaw - deck.spin + (clip.body ? curve(clip.body, t, 4) * rad : 0);
  const hip = V(side * 10 + deck.pos.x * 0.32, height - tuck, depth);
  if (clip.body || clip.turn) {
    hip.set(side * 10, 0, 0).applyAxisAngle(V(0, 1, 0), yawBody);
    const center = clip.body
      ? V(curve(clip.body, t, 2), curve(clip.body, t), curve(clip.body, t, 3))
      : V(0, height - tuck, depth);
    hip.add(center.applyAxisAngle(V(0, 1, 0), deck.yaw - deck.spin));
    hip.x += deck.pos.x;
    hip.z += deck.pos.z;
  }
  local.set(c * x - s * z, local.y, s * x + c * z);
  return {
    side,
    pos,
    rot,
    ankle,
    hip,
    local,
    yaw: yaw - deck.spin,
    yawBody: clip.body || clip.turn ? yawBody : 0,
    lift,
    flex,
  };
}
// Two-bone IK. The knee lies on the intersection circle of the hip and
// ankle spheres. A forward-facing pole keeps the bend on the toe side.
export function solveKnee({ ankle, hip, side, yawBody }) {
  const dir = hip.clone().sub(ankle),
    dist = dir.length();
  dir.normalize();
  const pole = V(-side * 0.11, 0, 1).applyAxisAngle(V(0, 1, 0), yawBody);
  pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  const along = (dist * dist + 41 ** 2 - 44 ** 2) / (2 * dist);
  return ankle
    .clone()
    .addScaledVector(dir, along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, 41 ** 2 - along ** 2)));
}

// Find the actual patch of rubber touching the curved grip once at each
// event. Its origin then stays on the deck as the shoe leaves or settles.
function gripHit(poseAt, time, index, span, strength) {
  const { deck, feet } = poseAt(time);
  const foot = feet[index];
  const inverse = deck.rot.clone().invert();
  let best = Infinity,
    spot,
    rubber;
  for (const sample of soles[index]) {
    const p = bendSole(sample.clone(), foot.flex)
      .applyQuaternion(foot.rot)
      .add(foot.pos)
      .sub(deck.pos)
      .applyQuaternion(inverse);
    if (Math.abs(p.z) >= halfWidth(p.x)) continue;
    const gap = p.y - grip(p.x, p.z);
    if (gap < best) {
      best = gap;
      spot = p;
      rubber = sample;
    }
  }
  return { time, span, strength, index, rubber, x: spot.x, z: spot.z };
}

export function gripWave(hit, ms, target) {
  const age = (ms - hit.time) / hit.span;
  if (age < 0 || age >= 1) return target.set(0, 0, 0, 0);
  const radius = 3.4 + 6.2 * age * (2 - age);
  return target.set(hit.x, hit.z, radius, hit.strength * (1 - ease(0.06, 1, age)));
}

// A clip supplies two foot tracks, deck rotation, teaching stops and events.
// All poses are evaluated from absolute time for reversible scrubbing.
export function createTrick(clip) {
  function poseAt(ms) {
    const t = clamp(ms, 0, clip.duration ?? duration);
    const deck = deckPose(t, clip);
    const tuck = clip.tuck ? curve(clip.tuck, t) : 0;
    return {
      deck,
      feet: [shoe(t, -1, deck, clip.back, tuck, clip), shoe(t, 1, deck, clip.front, tuck, clip)],
    };
  }
  const impactPose = deckPose(strike, clip);
  const tail = V(-40, grip(-40, 0) - ply, 0)
    .applyQuaternion(impactPose.rot)
    .add(impactPose.pos);
  const landing = clip.land ?? down;
  const impacts = clip.rideOn
    ? (clip.impacts ?? [])
    : [
        { time: strike, duration: 147, x: tail.x, z: tail.z, halfLength: 0 },
        ...(clip.landingHits ??
          [-axle, axle].map((x) => ({
            time: landing,
            duration: (clip.duration ?? duration) - landing,
            x,
            z: 0,
            halfLength: 8.45,
          }))),
      ];
  for (const time of clip.touchdowns ?? []) {
    const deck = deckPose(time, clip);
    const point = V(axle, wheelR - ride, 0)
      .applyQuaternion(deck.rot)
      .add(deck.pos);
    impacts.push({ time, duration: 150, x: point.x, z: point.z, yaw: deck.yaw, halfLength: 8.45 });
  }
  const gripHits = (clip.contacts ?? []).map((event) => gripHit(poseAt, ...event));
  return { duration, ...clip, poseAt, impacts, gripHits };
}
