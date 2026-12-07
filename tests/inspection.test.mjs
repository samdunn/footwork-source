import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLeg, makeShoe } from '../src/rider.js';
import { rigPoints, makeWires } from '../src/inspection.js';
import { pages } from '../src/pages.mjs';
import { kickflip } from '../src/kickflip.mjs';
import { V } from '../src/shape.mjs';
import { bendSole, outsole } from '../src/rig.mjs';
import { artwork, designs, wheels } from '../src/finishes.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
test('Foot rig displays the solved knees and the deforming toe for every teaching stop', () => {
  const leg = makeLeg();
  for (const { trick } of pages)
    for (const [t] of trick.stages) {
      for (const foot of trick.poseAt(t).feet) {
        const knee = leg.pose(foot.ankle, foot.hip, foot.side, foot.rot, foot.yawBody);
        const points = rigPoints(foot, knee);
        assert.equal(points.length, 8);
        near(points[0].distanceTo(points[6]), 41);
        near(points[6].distanceTo(foot.hip), 44);
        const tip = bendSole(V(0, 1.5, 12.3), foot.flex)
          .applyQuaternion(foot.rot)
          .add(foot.pos);
        near(tip.distanceTo(points[3]), 0);
        assert.equal(rigPoints(foot, null).length, 6);
      }
    }
  assert.equal(outsole(-1).length, 385);
  assert.equal(outsole(1).length, 385);
});
test('Wire passes share live positions and shader flex without accumulating on toggles', () => {
  const shoe = makeShoe(1),
    leg = makeLeg();
  const toggle = makeWires([shoe, leg.shin]);
  const source = [];
  shoe.traverse((o) => {
    if (o.isMesh) source.push(o);
  });
  source.push(leg.shin);
  toggle(false);
  assert.equal(leg.shin.children.length, 0);
  toggle(true);
  const overlays = source.map((m) => m.children.find((o) => o.material?.wireframe));
  for (const [i, wire] of overlays.entries()) {
    assert.equal(wire.geometry, source[i].geometry);
    assert.equal(wire.material.uniforms.flex, source[i].material.uniforms.flex);
    assert.equal(wire.material.vertexShader, source[i].material.vertexShader);
  }
  shoe.userData.forefoot.value = kickflip.poseAt(226).feet[1].flex;
  assert.ok(overlays[0].material.uniforms.flex.value > 0);
  toggle(false);
  assert.ok(overlays.every((w) => !w.visible));
  toggle(true);
  assert.ok(overlays.every((w) => w.visible));
  assert.equal(leg.shin.children.length, 1);
});
test('Every graphic paints a complete base without affecting the wheel choices', () => {
  assert.equal(new Set(wheels.map((w) => w[1])).size, wheels.length);
  assert.equal(new Set(designs.map((d) => d.name)).size, designs.length);
  const fills = [];
  const ctx = new Proxy(
    {
      fillRect(...args) {
        fills.push([this.fillStyle, ...args]);
      },
    },
    {
      get(o, k) {
        return o[k] ?? (() => {});
      },
    },
  );
  for (const [i, d] of designs.entries()) {
    fills.length = 0;
    artwork(ctx, 384, 96, i);
    assert.deepEqual(fills[0], [d.base, 0, 0, 384, 96]);
  }
});
