import test from 'node:test';
import assert from 'node:assert/strict';
import { V, axle, ride, wheelR, halfWidth, grip } from '../src/shape.mjs';
import { frontside, backside } from '../src/turns.mjs';
import {
  fifty,
  five,
  nose,
  lock,
  release,
  ledgeAt,
  capHeight,
  capWidth,
  blockHeight,
} from '../src/grinds.mjs';
import { indy, melon, handAt, hold, letGo } from '../src/grabs.mjs';

const center = (deck, side, z = 0) =>
  V(side * axle, wheelR - ride, z)
    .applyQuaternion(deck.rot)
    .add(deck.pos);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);

for (const clip of [frontside, backside]) {
  test(clip.name + ' rotates about the original nose axle through the final pivot', () => {
    const [, first, second] = clip.impacts;
    assert.equal(first.time, clip.stages[3][0]);
    assert.equal(second.time, clip.stages[4][0]);
    const { deck, feet } = clip.poseAt(first.time);
    assert.ok(Math.abs(deck.yaw) < Math.PI);
    assert.ok(feet[0].pos.y > feet[1].pos.y);
    near(deck.yaw, first.yaw);
    for (let t = 216; t <= second.time; t++) {
      const { deck } = clip.poseAt(t);
      const a = center(deck, 1),
        b = center(deck, -1);
      if (t < first.time) assert.ok(a.y > wheelR);
      else {
        near(a.y, wheelR);
        near(a.x, first.x);
        near(a.z, first.z);
      }
      if (t < second.time) assert.ok(b.y > wheelR);
      else {
        near(b.y, wheelR);
        near(b.x, second.x);
        near(b.z, second.z);
      }
    }
  });
}

for (const clip of [fifty, five, nose]) {
  test(clip.name + ' keeps the correct hangers on the cap and all wheels clear of the ledge', () => {
    const side = clip.grind.side;
    for (let t = 0; t <= clip.duration; t++) {
      const { deck } = clip.poseAt(t),
        { z, end } = ledgeAt(t);
      for (const s of [-1, 1]) {
        const hanger = center(deck, s);
        if (t >= lock && t <= release) {
          near(z, 0);
          assert.ok(hanger.x < end);
          if (!side || side === s) near(hanger.y, capHeight + 1.27);
          else assert.ok(hanger.y > capHeight + 6);
        }
        // Distance from a wheel center to the nearest point of each
        // support in side view, once the wheel overlaps it in depth.
        for (const dz of [-8.45, 8.45]) {
          const w = center(deck, s, dz);
          for (const [h, min] of [
            [capHeight, -capWidth / 2],
            [blockHeight, -33.7],
          ]) {
            if (w.z + 1.58 < z + min || w.z - 1.58 > z + capWidth / 2) continue;
            assert.ok(Math.hypot(Math.max(0, w.x - end), Math.max(0, w.y - h)) >= wheelR, 'wheel at ' + t);
          }
        }
      }
    }
  });
}

for (const clip of [indy, melon]) {
  test(clip.name + ' closes on the intended rail between the shoes and releases before landing', () => {
    const edge = clip === indy ? 1 : -1;
    assert.equal(clip.grab, edge);
    for (let t = hold; t <= letGo; t++) {
      const { pos, curl } = handAt(t, edge),
        { feet } = clip.poseAt(t);
      near(curl, 1);
      near(pos.z, edge * halfWidth(pos.x));
      near(pos.y, grip(pos.x, pos.z));
      assert.ok(feet[0].local.x + 12 < pos.x && feet[1].local.x - 12 > pos.x);
    }
    for (const t of [0, 215, 712, 850]) near(handAt(t, edge).opacity, 0);
    near(handAt(590, edge).curl, 0);
  });
}
