# Footwork

[Try Footwork](https://samdunn.org/footwork) · [Study a kickflip](https://samdunn.org/footwork/kickflip) · [Motion notes](docs/motion-study.md)

A little Three.js experiment for learning skateboard tricks. Pick one of 21 lessons, stop at the moment you want to understand, then move the camera around it. You can watch either stance at full, half or quarter speed.

[![A kickflip in midair with the ankle, knee and shoe joints visible](docs/rig.jpg)](https://samdunn.org/footwork/kickflip)

## Which foot catches the board first?

Open the kickflip and jump to **Catch**. Switch between **Angle** and **Top** without moving the playhead. The back shoe has met the grip. The front shoe still has a little way to go. Step forward three frames with the right arrow, or drag the timeline a hair on your phone.

In this animation the back foot catches at **592 ms** and the front at **627 ms**. That 35 ms gap is a choice in the animation. Skaters catch differently. I set the foot tracks by hand using slow-motion clips as visual references. The [frame comparisons](docs/motion-study.md) explain what I could see and where I had to estimate.

## Run locally

Use Node.js 22.12+ or 24 and npm.

```sh
git clone https://github.com/samdunn/footwork-source.git
cd footwork-source
npm ci
npm run dev
```

Open the local URL Vite prints. The viewer uses WebGL 2. Meshes, materials and the rider are generated in code. The fonts are local and the viewer works offline. Run `npm test` for the motion and contact checks. Run `npm run build` for a static site and a self-contained `dist/Footwork.html` that opens directly in a browser.

## Borrow the rig

The player, teaching stops and contact cues all sample the same clock. You can ask for a pose at any millisecond, in any order, without running a render loop. This is useful for making a movement diagram, plotting a joint path or comparing two versions of a trick.

```js
import { kickflip } from './src/kickflip.mjs'
import { solveKnee } from './src/rig.mjs'

const { deck, feet } = kickflip.poseAt(600)
const [back, front] = feet
console.log(front.ankle.toArray(), solveKnee(front).toArray())
console.log(back.lift, front.lift, deck.roll)
```

Try the [runnable example](examples/inspect.mjs) from the project root. The first command prints every stage and grip cue, including the second catch. The others sample one instant. The output is JSON with world-space joint positions in centimeters.

```sh
npm run --silent example
npm run --silent example -- kickflip 600
npm run --silent example -- ollie 275
```

| What to change | Where to start |
| --- | --- |
| Timing, foot placement and cues | [Kickflip tracks](src/kickflip.mjs) |
| How the shoes meet the board | [Pose and contact solver](src/rig.mjs) and [deck profile](src/shape.mjs) |
| How the leg bends and the toe flexes | [Knee solver](src/rig.mjs) and [rider mesh](src/rider.js) |
| How to draw the rig over the animation | [Inspection overlays](src/inspection.js) |
| How to add a lesson | [Motion authoring notes](docs/authoring.md) and [lesson list](src/pages.mjs) |

For a first edit, change the front shoe’s bank at the 205 ms key in `src/kickflip.mjs` from −42° to −30°. Jump to Pop, then orbit around the heel. Watch how the sole settles against the concave deck. Change the value back and compare.

## Getting around

- Drag the canvas to orbit. Scroll to scrub time. Pinch or use + and − to zoom.
- Press **1** for Angle, **2** for Top or **3** for Side. Switching views keeps your place in the trick. Top hides the legs and shows setup landmarks when paused. Goofy mirrors the demonstration.
- Play or press Space. Choose quarter, half or full speed. Loop starts enabled and includes a short hold after landing. Playback starts on request. Switching tricks preserves custom camera orbits, speed, stance and playback state. The Angle preset faces the heel edge for Melon.
- Tap a stage or drag the timeline to stop at a pose. On phones and touch screens, the two arrows beside the current cue pause playback and jump one teaching stage in either direction. Left and right step by 1/60 second. Shift with either arrow moves between stages. Home and End go to the first and last poses.

## Settings

The Settings menu switches between Regular and Goofy, selects one of four deck finishes and sets the wheel color. View underside pauses the lesson and uses a separate camera to inspect the board. Show trick or dismiss the menu to return to the same pose and orbit. The browser remembers stance, finish and wheels where local storage is available.

Foot rig projects the solved knee, ankle and flexing shoe landmarks into the current camera. Top shows the foot joints alone. Wireframe reuses the original mesh positions, vertex shaders and flex uniforms. Both overlays start off when the page loads. Reset restores the default setup.

## Contributing

For a movement correction, include the trick, stance, view, stage or time, and what you see. A link to a reference with a timestamp helps. Please keep third-party footage out of the repository. For a code change, run `npm test` and `npm run build` and check the motion from Angle and Top. The [authoring notes](docs/authoring.md) cover keyframes, contact cues and adding lessons.

## License

Footwork’s original code, documentation, lesson data and rendered previews use the [MIT license](LICENSE). [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) carries its own MIT notice. The [GitHub mark](https://github.com/primer/octicons) uses the [Octicons MIT license](docs/octicons-LICENSE.txt). The bundled fonts retain their SIL Open Font Licenses for [Sunny Marker](public/fonts/OFL.txt) and [TikTok Sans](public/fonts/TikTokSans-OFL.txt). Reference videos and articles belong to their respective creators and are linked here for study.
