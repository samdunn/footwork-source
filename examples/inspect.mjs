// Run with npm run example, or try npm run example -- ollie 275
import { pages } from '../src/pages.mjs';
import { solveKnee } from '../src/rig.mjs';
import { rad } from '../src/shape.mjs';

const [slug = 'kickflip', time] = process.argv.slice(2);
const trick = pages.find((page) => page.media === slug)?.trick;
if (!trick) {
  console.error('Choose one of ' + pages.map((p) => p.media).join(', '));
  process.exit(1);
}
if (time !== undefined && (!Number.isFinite(+time) || +time < 0 || +time > trick.duration)) {
  console.error('Choose a time between 0 and ' + trick.duration + ' ms.');
  process.exit(1);
}

// The stage list and the contact cues can have different timestamps.
const stages = new Map(trick.stages.map(([ms, name]) => [ms, name]));
const beats = new Set([...stages.keys(), ...trick.gripHits.map((hit) => hit.time)]);
const times = time === undefined ? [...beats].sort((a, b) => a - b) : [+time];
const xyz = (v) => v.toArray().map((n) => +n.toFixed(2));
const samples = times.map((ms) => {
  const { deck, feet } = trick.poseAt(ms);
  return {
    ms,
    stage: stages.get(ms) ?? null,
    gripCues: trick.gripHits.filter((hit) => hit.time === ms).map((hit) => (hit.index ? 'front' : 'back')),
    rollDegrees: +(deck.roll / rad).toFixed(1),
    feet: feet.map((foot, i) => ({
      foot: i ? 'front' : 'back',
      ankleCm: xyz(foot.ankle),
      kneeCm: xyz(solveKnee(foot)),
    })),
  };
});
console.log(JSON.stringify(samples, null, 2));
