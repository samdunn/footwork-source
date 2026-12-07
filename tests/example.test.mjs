import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import { kickflip } from '../src/kickflip.mjs';
import { pages } from '../src/pages.mjs';
import { solveKnee } from '../src/rig.mjs';

const run = (...args) => JSON.parse(execFileSync(process.execPath, [
  fileURLToPath(new URL('../examples/inspect.mjs', import.meta.url)), ...args,
]));

test('The headless example includes both kickflip catches, even between teaching stops', () => {
  const frames = run();
  assert.deepEqual(frames.filter((f) => f.gripCues.length).map((f) => [f.ms, ...f.gripCues]), [
    [250, 'front'], [592, 'back'], [627, 'front'],
  ]);
  assert.deepEqual(run('kickflip', '592')[0], frames.find((f) => f.stage === 'Catch'));
  assert.equal(run('ollie', '275')[0].feet.length, 2);
});

test('Solving the knees leaves the source pose intact and supports out-of-order sampling', () => {
  for (const { trick } of pages) {
    const sample = (t) => trick.poseAt(t).feet.map((foot) => solveKnee(foot).toArray());
    const forward = trick.stages.map(([ms]) => sample(ms));
    const reverse = [...trick.stages].reverse().map(([ms]) => sample(ms));
    assert.deepEqual(forward, reverse.reverse());
  }
  const foot = kickflip.poseAt(600).feet[0];
  const before = JSON.stringify(foot);
  solveKnee(foot);
  assert.equal(JSON.stringify(foot), before);
});
