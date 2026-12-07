import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pages, groups } from '../src/pages.mjs';
import { manual, push, brake, carve, kickturn, ticTac, hippie } from '../src/riding.mjs';
import { shuvit, frontside, backside } from '../src/turns.mjs';
import { truckRotation } from '../src/rig.mjs';
import { Vector4 } from 'three';
import { ollie } from '../src/ollie.mjs';
import { shove } from '../src/shove.mjs';
import { heelflip } from '../src/heelflip.mjs';
import { kickflip } from '../src/kickflip.mjs';
import { duration, outsole, bendSole, gripWave } from '../src/rig.mjs';
const { stages, poseAt } = kickflip;
import {
  V,
  axle,
  wheelR,
  ride,
  grip,
  halfWidth,
  ply,
  truckCenter,
  boltOffset,
  rad,
} from '../src/shape.mjs';

const soles = [outsole(-1), outsole(1)];
const tail = V(-40, grip(-40, 0) - ply, 0);
const world = (point, pose) => point.clone().applyQuaternion(pose.rot).add(pose.pos);
const near = (a, b, epsilon = 1e-6) =>
  assert.ok(Math.abs(a - b) < epsilon, 'Expected ' + a + ' to be within ' + epsilon + ' of ' + b);

test('The tail strikes at Pop, and wheels meet the ground after Catch', () => {
  const { deck } = poseAt(stages[1][0]);
  near(world(tail, deck).y, 0);
  near(world(V(-axle, wheelR - ride, 0), deck).y, wheelR);
  for (const t of [0, 712, duration]) {
    const p = poseAt(t);
    for (const x of [-axle, axle])
      for (const z of [-8.45, 8.45]) {
        near(world(V(x, wheelR - ride, z), p.deck).y, wheelR);
      }
  }
});
test('One continuous heel-side roll, inverted on Flip and grip up on Catch', () => {
  near(poseAt(250).deck.roll, 0);
  near(poseAt(421).deck.roll, -Math.PI);
  near(poseAt(592).deck.roll, -2 * Math.PI);
  let last = 0;
  for (let t = 0; t <= duration; t++) {
    const { deck } = poseAt(t);
    assert.ok(deck.roll <= last && last - deck.roll < 0.03);
    last = deck.roll;
    assert.ok(world(tail, deck).y >= -1e-6);
  }
});
function closestAt(t, i, clip = kickflip) {
  const { feet, deck } = clip.poseAt(t);
  const inv = deck.rot.clone().invert();
  let gap = Infinity,
    spot;
  for (const sample of soles[i]) {
    const p = world(bendSole(sample.clone(), feet[i].flex), feet[i]).sub(deck.pos).applyQuaternion(inv);
    const d = p.y - grip(p.x, p.z);
    if (Math.abs(p.x) < 40 && Math.abs(p.z) < halfWidth(p.x) && d < gap) {
      gap = d;
      spot = p;
    }
  }
  return { gap, spot };
}
test('A planted sole follows the concave, then releases at the nose. Back foot catches first.', () => {
  for (const i of [0, 1])
    for (const time of [0, 120, 170, 627, 712, 850]) near(closestAt(time, i).gap, 0, 0.12);
  assert.ok(poseAt(170).feet[0].flex > 0.28);
  assert.ok(closestAt(215, 0).gap > 3);
  near(closestAt(215, 1).gap, 0, 0.12);
  const flick = closestAt(250, 1);
  near(flick.gap, 0, 0.1);
  assert.ok(flick.spot.x > 33 && flick.spot.z < -4);
  near(closestAt(592, 0).gap, 0, 0.1);
  assert.ok(closestAt(592, 1).gap > 4);
});
for (const { trick: clip } of pages) {
  const { stages, poseAt, impacts, duration } = clip;
  test(
    clip.name + ' has reachable legs, continuous feet, and clear wheels and deck at every millisecond',
    () => {
      const p = V();
      let prev;
      for (let t = 0; t <= duration; t++) {
        const { feet, deck } = poseAt(t),
          inv = deck.rot.clone().invert();
        for (const [i, f] of feet.entries()) {
          assert.ok(f.hip.distanceTo(f.ankle) < 85);
          if (prev) assert.ok(f.pos.distanceTo(prev[i].pos) < 0.65);
          for (const sample of soles[i]) {
            bendSole(p.copy(sample), f.flex).applyQuaternion(f.rot).add(f.pos);
            assert.ok(p.y >= -1e-6);
            p.sub(deck.pos).applyQuaternion(inv);
            if (Math.abs(p.x) < 40 && Math.abs(p.z) < halfWidth(p.x)) {
              const h = p.y - grip(p.x, p.z);
              if (h < -0.001 && h > -ply + 0.001) assert.fail('Deck intersects foot ' + i + ' at ' + t);
            }
            if (Math.abs(Math.abs(p.z) - 8.45) < 1.58) {
              assert.ok(Math.hypot(Math.abs(p.x) - axle, p.y + ride - wheelR) >= wheelR);
            }
          }
        }
        prev = feet;
      }
    },
  );
  test(clip.name + ' reverse and random seeks always reconstruct the same poses', () => {
    const samples = stages.map(([ms]) => poseAt(ms));
    for (let i = stages.length - 1; i >= 0; i--) assert.deepEqual(poseAt(stages[i][0]), samples[i]);
  });

  if (!clip.rideOn && !clip.turn)
    test(clip.name + ' Pop and Land select the exact first frame of each ground ripple', () => {
      const [pop, rear, front] = impacts;
      near(pop.time, stages.find(([, name]) => name === 'Pop')[0]);
      near(pop.z, world(tail, poseAt(pop.time).deck).z);
      near(pop.x, world(tail, poseAt(pop.time).deck).x);
      for (const hit of [rear, front]) {
        near(hit.time, stages.at(-1)[0]);
        near(hit.time + hit.duration, duration);
        for (const z of [-hit.halfLength, hit.halfLength]) {
          const wheel = V(hit.x, wheelR - ride, z);
          near(world(wheel, poseAt(hit.time).deck).y, wheelR);
          assert.ok(world(wheel, poseAt(hit.time - 1).deck).y > wheelR);
        }
      }
      assert.ok(world(tail, poseAt(pop.time - 1).deck).y > 0);
      assert.ok(world(tail, poseAt(pop.time + 1).deck).y > 0);
    });

  if (clip.gripHits.length)
    test(clip.name + ' grip cues follow the exact patch of rubber and fade when scrubbing', () => {
      const w = new Vector4();
      for (const hit of clip.gripHits) {
        const { deck, feet } = poseAt(hit.time),
          f = feet[hit.index];
        const p = world(bendSole(hit.rubber.clone(), f.flex), f)
          .sub(deck.pos)
          .applyQuaternion(deck.rot.clone().invert());
        near(p.y, grip(p.x, p.z), 0.01);
        near(hit.x, p.x);
        near(hit.z, p.z);
        near(gripWave(hit, hit.time - 1, w).w, 0);
        near(gripWave(hit, hit.time, w).w, hit.strength);
        const r = w.z;
        assert.ok(gripWave(hit, hit.time + hit.span / 2, w).z > r);
        near(gripWave(hit, hit.time + hit.span, w).w, 0);
        near(gripWave(hit, hit.time, w).z, r);
      }
    });
}
test('Backside scoop turns the board heelward before the front-foot catch', () => {
  let previous = 0;
  for (let t = 0; t <= duration; t++) {
    const { deck, feet } = shove.poseAt(t);
    assert.ok(deck.yaw <= previous + 1e-8 && previous - deck.yaw < 0.02);
    previous = deck.yaw;
    near(deck.roll, 0);
    assert.ok(world(tail, deck).y >= -1e-6);
    assert.ok(feet[0].pos.x < feet[1].pos.x);
  }
  near(shove.poseAt(383).deck.yaw, -Math.PI / 2);
  near(shove.poseAt(565).deck.yaw, -Math.PI);
  assert.ok(shove.poseAt(305).feet[0].pos.z < -15);
  near(shove.poseAt(565).feet[1].lift, 0);
  assert.ok(shove.poseAt(565).feet[0].lift > 5);
  near(shove.poseAt(608).feet[0].lift, 0);
});
test('The board has flat truck beds, dished rails and distinct nose and tail kicks', () => {
  near(halfWidth(0) * 2, 8.25 * 2.54);
  near(2 * (truckCenter - boltOffset), 14.25 * 2.54);
  for (const side of [-1, 1]) {
    for (const dx of [-boltOffset, boltOffset]) near(grip(side * (truckCenter + dx), 2.06), 0);
    near(grip(0, side * halfWidth(0)) - grip(0, 0), 1.2);
    const slope = grip(side * 38, 0) - grip(side * 37, 0);
    near(Math.atan(slope) / rad, side > 0 ? 20 : 19);
    near(halfWidth(side * 40), 0, 0.00001);
  }
});

test('Heelflip leads with the outside heel, reverses roll and brings the back foot down first', () => {
  const [brush, back, front] = heelflip.gripHits;
  near(brush.time, heelflip.stages[2][0]);
  assert.equal(brush.index, 1);
  assert.ok(brush.rubber.z < -9 && brush.x > 32 && brush.z > 6);
  assert.ok(halfWidth(brush.x) - brush.z < 1);
  assert.ok(kickflip.gripHits[0].rubber.z > 8 && kickflip.gripHits[0].z < 0);
  const lead = heelflip.poseAt(385).feet[1];
  assert.ok(lead.local.z > 22 && lead.local.x > 40);
  assert.ok(world(V(0, 0, 13), lead).y > world(V(0, 0, -12), lead).y + 8);
  near(heelflip.poseAt(brush.time).deck.roll, 0);
  near(heelflip.poseAt(heelflip.stages[3][0]).deck.roll, Math.PI);
  near(heelflip.poseAt(back.time).deck.roll, 2 * Math.PI);
  assert.equal(back.index, 0);
  assert.equal(front.index, 1);
  assert.ok(heelflip.poseAt(back.time).feet[1].lift > 4);
  near(heelflip.poseAt(front.time).feet[1].lift, 0);
  let prev = 0;
  for (let t = 0; t <= duration; t++) {
    const { deck } = heelflip.poseAt(t);
    assert.ok(deck.roll >= prev && deck.roll - prev < 0.025);
    assert.ok(world(tail, deck).y >= -1e-6);
    prev = deck.roll;
  }
});

test('Ollie slides on the outside of the shoe and levels as the tail rises', () => {
  const [, [pop], [slide], [level], [land]] = ollie.stages;
  const [pocket, rear] = ollie.gripHits;
  assert.equal(pocket.index, 1);
  assert.ok(pocket.x > 30 && pocket.rubber.x > 4 && pocket.rubber.z > 8);
  assert.equal(rear.index, 0);
  near(rear.time, level);
  assert.ok(closestAt(pop, 0, ollie).gap > 1);
  assert.ok(closestAt(slide, 0, ollie).gap > 3);
  near(closestAt(level, 0, ollie).gap, 0, 0.1);
  const high = ollie.poseAt(slide);
  assert.ok(high.deck.pitch > ollie.poseAt(pop).deck.pitch);
  assert.ok(high.feet[1].local.x - ollie.poseAt(0).feet[1].local.x > 16);
  const flat = ollie.poseAt(level);
  near(flat.deck.pitch, 0);
  assert.ok(flat.feet[1].pos.x - high.feet[1].pos.x > 15);
  let prev = high;
  for (let t = 0; t <= land; t++) {
    const pose = ollie.poseAt(t);
    near(pose.deck.yaw, 0);
    near(pose.deck.roll, 0);
    near(closestAt(t, 1, ollie).gap, 0, 0.1);
    if (t > slide && t <= level) {
      assert.ok(pose.deck.pitch <= prev.deck.pitch);
      assert.ok(world(tail, pose.deck).y > world(tail, prev.deck).y);
    }
    prev = pose;
  }
  for (const foot of ollie.poseAt(land).feet) near(Math.abs(foot.local.x), truckCenter, 3);
});

test('Trick progression and direct routes agree, with every stage reachable', () => {
  assert.deepEqual(
    groups[0].lessons.map((p) => p.name),
    [
      'Ollie',
      'Manual',
      'Shove-it',
      'Pop Shove-it',
      'Frontside 180',
      'Backside 180',
      'Kickflip',
      'Heelflip',
    ],
  );
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const route = config.rewrites.find((r) => r.destination === '/:lesson.html');
  const pattern = new RegExp('^' + route.source.replace(':lesson', '') + '$');
  for (const { path } of pages) assert.match(path, pattern);
  assert.equal(new Set(pages.map((p) => p.path)).size, pages.length);
  for (const { trick, media, path } of pages) {
    assert.equal(path, '/footwork/' + media);
    assert.equal(trick.starts.length, trick.stages.length);
    assert.ok(trick.gripHits.length <= 3 && trick.impacts.length <= 3);
    trick.stages.forEach(([time], i) => {
      assert.equal(
        trick.starts.findLastIndex((t) => t <= time),
        i,
      );
      assert.ok(time < trick.duration);
    });
  }
});

test('The feet turn with the deck on 180s and stay facing forward on a low shove-it', () => {
  for (const clip of [frontside, backside]) {
    const middle = clip.poseAt(clip.stages[2][0]);
    near(middle.deck.yaw, (clip.turn * Math.PI) / 2);
    const { deck, feet } = clip.poseAt(clip.stages.at(-1)[0]);
    near(deck.yaw, clip.turn * Math.PI);
    assert.ok(feet[0].pos.x > feet[1].pos.x);
    near(feet[0].yawBody, deck.yaw);
  }
  const { feet, deck } = shuvit.poseAt(645);
  near(deck.yaw, -Math.PI);
  assert.ok(feet[0].pos.x < feet[1].pos.x);
  for (let t = 0; t <= 645; t++) {
    const d = shuvit.poseAt(t).deck;
    assert.ok(world(tail, d).y > 0 && d.pos.y < ride + 8);
  }
});

test('Pivots stay on the rear truck and mark front-wheel touchdown only', () => {
  for (const clip of [manual, kickturn, ticTac]) {
    const rear = V(-axle, wheelR - ride, 0),
      front = V(axle, wheelR - ride, 0);
    for (let t = 0; t <= clip.duration; t++) {
      const { deck } = clip.poseAt(t);
      near(world(rear, deck).distanceTo(V(-axle, wheelR, 0)), 0);
      assert.ok(world(tail, deck).y > 0);
    }
    assert.equal(clip.impacts.length, clip.touchdowns.length);
    for (const hit of clip.impacts) {
      const p = world(front, clip.poseAt(hit.time).deck);
      near(p.y, wheelR);
      near(p.x, hit.x);
      near(p.z, hit.z);
      assert.ok(world(front, clip.poseAt(hit.time - 1).deck).y > wheelR);
    }
  }
});

test('Carving banks the deck and steers the trucks while all four wheels stay down', () => {
  assert.ok(carve.poseAt(475).deck.lean > 0 && carve.poseAt(1520).deck.lean < 0);
  for (let t = 0; t <= carve.duration; t += 5) {
    const { deck } = carve.poseAt(t);
    for (const side of [-1, 1])
      for (const z of [-8.45, 8.45]) {
        const wheel = V(0, wheelR - ride, z).applyQuaternion(truckRotation(side, deck.lean));
        wheel.x += side * axle;
        near(world(wheel, deck).y, wheelR);
      }
  }
});

test('A push leaves the ground, the brake returns to it and a hippie jump never lifts the deck', () => {
  function groundGap(clip, t) {
    const foot = clip.poseAt(t).feet[0];
    return Math.min(...soles[0].map((p) => world(bendSole(p.clone(), foot.flex), foot).y));
  }
  for (const t of [0, 295, 495]) near(groundGap(push, t), 0);
  assert.ok(groundGap(push, 690) > 15);
  near(closestAt(960, 0, push).gap, 0, 0.1);
  assert.ok(groundGap(brake, 605) > 12);
  for (const t of [760, 850, 1260]) near(groundGap(brake, t), 0);
  for (let t = 0; t <= hippie.duration; t++) near(hippie.poseAt(t).deck.pos.y, ride);
  for (const i of [0, 1]) assert.ok(closestAt(485, i, hippie).gap > 15);
});
