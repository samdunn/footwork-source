import assert from 'node:assert/strict';
import test from 'node:test';
import { boardslide, lipslide, railHeight, railRadius, contact, release } from '../src/slides.mjs';
import { V, axle, ride, wheelR, ply, halfWidth, grip, rad } from '../src/shape.mjs';
import { frameBoard } from '../src/framing.mjs';
import { pages } from '../src/pages.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
const world = (p, d) => p.clone().applyQuaternion(d.rot).add(d.pos);
const axleCenter = (s, z = 0) => V(s * axle, wheelR - ride, z);
const section = [];
for (let x = -40; x <= 40; x += 2) {
  for (const f of [-1, -0.5, 0, 0.5, 1]) {
    const z = f * halfWidth(x);
    section.push(V(x, grip(x, z) - ply, z));
  }
}
for (const clip of [boardslide, lipslide]) {
  const { railAt, cross } = clip.rail;
  const side = clip === boardslide ? 1 : -1;
  test(clip.name + ' takes the correct truck over first, then rides on the deck', () => {
    for (const t of [cross - 1, cross, cross + 1]) {
      const { deck } = clip.poseAt(t);
      const dz = world(axleCenter(side), deck).z - railAt(t).z;
      if (t === cross) near(dz, 0);
      else assert.equal(Math.sign(dz), Math.sign(cross - t));
      assert.ok(world(axleCenter(-side), deck).z > railAt(t).z);
    }
    for (let t = 0; t <= clip.duration; t++) {
      const { deck } = clip.poseAt(t);
      const { z, end } = railAt(t);
      const distance = (p) =>
        Math.hypot(Math.max(0, p.x - end), p.z - z, p.y - railHeight + railRadius) - railRadius;
      for (const truck of [-1, 1]) {
        for (const offset of [-8.45, 8.45]) {
          const wheel = world(axleCenter(truck, offset), deck);
          assert.ok(distance(wheel) >= Math.hypot(wheelR, 1.58), 'wheel at ' + t);
        }
      }
      for (const p of section) assert.ok(distance(world(p, deck)) >= -1e-6, 'deck at ' + t);
      if (t >= contact && t <= release) {
        near(deck.yaw, (side * Math.PI) / 2);
        near(deck.pitch, 0);
        near(z, 0);
        near(distance(world(V(0, -ply, 0), deck)), 0);
        assert.ok(end > deck.pos.x);
      }
    }
    near(clip.poseAt(clip.land).deck.yaw, 0);
  });
}

test('Default framing keeps the kicks and wheel bottoms away from the viewport fade', () => {
  for (const { trick } of pages) {
    const times = new Set(trick.stages.map(([t]) => t));
    for (let t = 0; t <= trick.duration; t += 24) times.add(t);
    for (const t of times) {
      const { deck } = trick.poseAt(t);
      for (const [az, el] of [
        [trick.rail ? -38 : trick.grab === -1 ? 158 : -22, 29],
        [0, 5],
        [0, 90],
      ]) {
        const a = az * rad,
          b = el * rad;
        const up = V(-Math.sin(b) * Math.sin(a), Math.cos(b), -Math.sin(b) * Math.cos(a));
        // Force a tighter span than the studio presets to exercise both limits.
        const aim = deck.pos.clone().add(V(0, 18, 0));
        const h = frameBoard(deck, up, aim, 100, 2) / 2;
        const relative = (p) => world(p, deck).sub(aim).dot(up) / h;
        for (const p of [section[2], section.at(-3)]) {
          assert.ok(relative(p) > -0.419 && relative(p) < 0.4, trick.name + ' rim ' + t);
        }
        for (const side of [-1, 1])
          for (const z of [-8.45, 8.45]) {
            const height = relative(axleCenter(side, z));
            assert.ok(height - wheelR / h >= -0.411, trick.name + ' wheel ' + t);
          }
      }
    }
  }
});
