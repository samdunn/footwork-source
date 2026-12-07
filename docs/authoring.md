# Authoring a lesson

## Make a new clip

1. Start with [the kickflip](../src/kickflip.mjs) for a flip or [the riding lessons](../src/riding.mjs) for a board that stays on the ground. Name the new export and pass its tracks to `createTrick`.
2. Choose the poses a learner should see. Each `stages` entry gives the exact time, label and short instruction. The corresponding `starts` entry determines when the label appears during playback. Keep both lists in time order.
3. Set keyframes for each shoe. For example, the front shoe at the kickflip release uses `[250, 26.6, -13.3, 52, 32, -36, 0, 12]`. The last four values set toe angle, bank, lift and flex. Lift controls the shoe’s offset from its support surface. The solver checks up to 385 points per sole near contact.
4. Mark the grip cues as `[timeMs, footIndex, durationMs, strength]`. Back is 0 and front is 1. The time comes from the author. The solver locates the patch of rubber nearest the grip at that instant. A cue can fall between two teaching stops.
5. Register the clip in [pages.mjs](../src/pages.mjs) and the lesson rewrite in [vercel.json](../vercel.json). Add a matching poster and silent MP4 in `public/share`. Update lesson counts, order and contact tests in [tests](../tests).
6. Inspect the motion in both stances at quarter speed. Check the foot rig, the underside at the flip and both contact rings. Test at the boundaries between stages, too.

## What the viewer models

[Footwork](https://samdunn.org/footwork) is a Three.js viewer for studying skateboard footwork. It opens on the [ollie](https://samdunn.org/footwork/ollie). The numbered Tricks list then moves through a manual, shove-it, pop shove-it, frontside and backside 180s, [kickflip](https://samdunn.org/footwork/kickflip) and heelflip. This is a suggested sequence. Some skaters find one flip direction easier than the other.

The separate Riding list starts with pushing and foot braking, followed by carving, kickturns, tic tacs and a hippie jump. Practice at low speed in a clear, level space with appropriate protection. The camera tracks the board so you can study the feet. Travel speed and stopping distance are not simulated.

Grinds & slides compares the 50-50, 5-0 and nosegrind on a low white ledge, then the boardslide and lipslide on a round flat bar. Use Top and the Cross stop to see which truck clears the rail. Grabs shows an Indy and a Melon from opposite sides of the deck. See the [motion review](motion-study.md) for reference frames, hand placement and the limits of each comparison.

The kickflip sequence uses centimeters, milliseconds and a right-handed frame with X toward the nose, Y up and Z toward the toes. `src/rig.mjs` evaluates each pose independently of the last one. The rear axle is the pivot until the tail strikes. Board height then follows a ballistic arc with a separately authored pitch, yaw and one continuous roll. The shoes have separate orientation and translation tracks. Grounded poses fit sampled outsole points to the concave grip surface. Two-bone inverse kinematics in `src/rig.mjs` locates each knee from the ankle and hidden hip.

Each lesson passes foot tracks, orientation, teaching stages and timed contacts to `createTrick`. `src/pages.mjs` groups the clips in their teaching order for both navigation controls and the static pages.

Foot keys are [time, X, Z, heading, toe down, bank, lift, forefoot flex] with angles in degrees. A new clip can supply keyframes from manual analysis or tracked poses after conversion to these units. The viewer does not extract motion from video. Horizontal spin is canceled in the rider frame and applied to contact coordinates so the feet face forward while the board turns underneath. The shove-it follows the [skatedeluxe scoop sequence](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-pop-shove-it/) with a front-foot-first catch.

The riding lessons in `src/riding.mjs` follow [Skateboard GB’s beginner guide](https://skateboardgb.org/beginners/learn-to-skate-guide/). The shoe switches between deck and pavement contact during a stride. Kickturns and tic tacs pivot about the rear axle, while a manual holds that balance without yaw. Carving tilts the deck and steers the two hangers in opposite directions. A hippie jump leaves the deck on the ground. The lateral travel of a rolling board is omitted in the centered view.

`src/turns.mjs` contrasts a [low shove-it](https://howtoskate.com.au/blog/2020/11/3/how-to-make-shuvits-easier-the-skateboard-basics-shuvit-and-pop-shuvit-skate-tutorial) with [frontside](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-fs-180-ollie/) and [backside](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-bs-180-ollie/) ollie rotations. In the latter two clips, the feet rotate with the deck and the knees follow the turn. These instructional animations are hand-keyed approximations.

For the ollie, frames 140–215 of [Slow Motion Ollie](https://makeagif.com/gif/slow-motion-ollie-Ln8i7B) show the ankle bank, the outside edge sliding up the grip and the tail rising under the back foot. Frame 158 approximately matches the 215 ms tail strike. Frame 170 matches the steepest pitch (44° at 275 ms), and 214 matches level (495 ms). The time scale is estimated. The front shoe stays in contact through the slide, so its cue marks pressure into the nose pocket. The optional hip tuck track lets the back foot stay close to the tail through the rise. The close-up ends around level. A [second view](https://tenor.com/view/ollie-skateboarding-skate-trick-skateboard-tricks-gif-20373413) shows the descent and landing. See also the [skatedeluxe sequence](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-ollie/).

For the heelflip, the [slow-motion reference](https://tenor.com/view/skate-heelflip-skatebroad-gif-11705099743964299370) was checked from frames 42–104, using approximately 57 for tail strike and 94 for landing. The [front view](https://tenor.com/view/skate-skating-skateboard-skateboarding-kevin-gif-20770903) and [skatedeluxe sequence](https://skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-heelflip/) help resolve the toe lift and outward sweep. The modeled heel leaves the toe-side nose pocket at 278 ms, the board reaches inversion at 445 ms and the feet return at 612 and 644 ms. The exact catch order is hard to see in the reference. This interpretation uses a back-foot-first catch.

`src/directions.js` projects curved arrows next to the moving shoe at the flick, scoop and catch. The overhead shove-it has a separate spin cue. Setup labels and arrows switch sides with the stance.

For the shoe cues, the rig samples the bent sole and finds the closest point inside the deck outline at the flick, scoop or catch. A pale ring expands on the curved grip and a glint on the sole carries the beat into shallow views. Select Flick at 250 ms or Catch at 592 ms on the kickflip to inspect these moments.

The 80 cm deck uses [8.25-inch width and 14.25-inch deck wheelbase](https://www.boardpusher.com/custom-skateboards/shapes/825-skateboard-shape), measured between the inner holes. The [Morphium Steep profile](https://morphiumskateboards.com/en/production/steep-boards/) provided the 20° nose, 19° tail and 12 mm rail rise. The transition radii and plan outline are approximations. Both rendering and contact detection sample the same shape functions.

![The back foot catching the board](catch.jpg)

The stage markers are inspection poses. Pop at 215 ms and Land at 712 ms select the first instant of ground contact. The white ripples start at the tail and at each axle, respectively. Their age is a function of the playhead so paused, forward and backward seeks agree. The forefoot flexes about a weighted joint shared by every shoe material, and the same deformation runs on the outsole contact samples.

The [side view](https://tenor.com/view/kickflip-gif-18399082) and [low view](https://tenor.com/view/ch-kickflip-jdc-skateboard-gif-15539608) informed this pass. I compared frames 6 through 47 of the 52-frame side clip with the previous and revised poses. I used frame 19 as the approximate tail strike and frame 42 as touchdown. The source capture speed is unknown, so the 497 ms interval between those events comes from the simulation. At the strike, the rear heel is rising and the front ankle is already banked. At frame 26 (366 ms), the old board was pitched up 7.1° and the revised board is pitched up 24.8°. The reference shows the nose still high as the underside turns past the camera. The roll starts at 250 ms, the front foot follows through beyond the corner, and the back foot catches at 592 ms before the front at 627 ms. These angles describe the authored rig.

The wheels touch down at 712 ms and the final pose at 850 ms includes knee compression. The timing is hand-authored for this study. It has not been reviewed by a skate coach. Tests sample the soles, wheels and deck at millisecond intervals. They do not establish biomechanical accuracy.

The movement draws on [skatedeluxe’s kickflip breakdown](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-kickflip/) and [Sidewalk’s illustrated sequence](https://sidewalkmag.com/longform/intermediate-kickflip). Both describe a possible technique. Placement varies by skater.


The shape functions in `src/shape.mjs` are shared by the model and contact solver. `src/board.js` builds the deck, trucks and wheels. `src/studio.js` handles lighting, shadows and framing. `src/main.js` owns the playback clock, controls and input handling. Sunny Marker and TikTok Sans are bundled with their licenses under `public/fonts`.

## Sharing and hosting

The hosted demo uses the `/footwork/` path. If you host a fork elsewhere, update the origin in `src/sharing.mjs`, the paths in `src/pages.mjs` and `src/main.js`, the build prefix and rewrites in `vercel.json`, and the source link in `index.html`.

The canonical paths are listed in `src/pages.mjs`. Vercel runs `share.mjs` after Vite to write a static HTML head for each trick. The viewer uses the same preview data when switching lessons or navigating browser history. The build checks for both media files. The JPEG and silent H.264 files in `public/share` are 1200 × 630. The 60 fps clips start at their poster frame and wrap through one three-second pass. The kickflip opens at 365 ms and both the pop shove-it and heelflip at 465 ms. These previews are separate from playback in the viewer.

### Search and direct links

Give each lesson a distinct how-to heading and description in `src/pages.mjs`. The build uses those fields, the lesson groups and the timeline cues to generate readable HTML for each lesson and a directory at `/footwork`. The short social titles stay separate. Keep the route list in `vercel.json` in sync with lesson slugs. The site’s robots.txt points to `/footwork/sitemap.xml`, which the build generates from the same list.

### Web Analytics

On www.samdunn.org, the directory and each lesson report a cookieless page view to the main site’s Vercel Web Analytics project. The URLs come from the same route list as the sitemap. The viewer strips query strings and fragments, respects Do Not Track and Global Privacy Control, and ignores playback, scrubbing, camera changes and repeated selections. Offline builds, forks on other domains and preview deployments send no analytics.
