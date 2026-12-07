import { boardslide, lipslide } from './slides.mjs';
import { indy, melon } from './grabs.mjs';
import { fifty, five, nose } from './grinds.mjs';
import { ollie } from './ollie.mjs';
import { kickflip } from './kickflip.mjs';
import { heelflip } from './heelflip.mjs';
import { shove } from './shove.mjs';
import { frontside, backside, shuvit } from './turns.mjs';
import { manual, carve, kickturn, ticTac, hippie, push, brake } from './riding.mjs';

// One sequence drives the desktop list, phone picker, URLs and static share pages.
function lesson(trick, media, description, alt) {
  return { trick, media, name: trick.name, path: '/footwork/' + media, description, alt };
}
export const groups = [
  {
    name: 'Tricks',
    lessons: [
      lesson(
        ollie,
        'ollie',
        'Slow down a 3D ollie and follow the front shoe up the grip as the tail rises to level the board.',
        'A blue skate shoe slides up the grip of a rising skateboard as the back foot lifts off the tail.',
      ),
      lesson(
        manual,
        'manual',
        'Find the balance point over the rear truck and lower the front wheels gently.',
        'Blue shoes balance a skateboard on the rear wheels.',
      ),
      lesson(
        shuvit,
        'shove-it',
        'Study a low backside shove-it. Watch the back foot sweep the tail without popping it.',
        'Two blue shoes hover just above a skateboard spinning close to the ground.',
      ),
      lesson(
        shove,
        'pop-shove-it',
        'Follow the scoop, the 180° spin and the front-foot catch. Scrub a 3D pop shove-it from any angle.',
        'Two blue shoes frame a maple skateboard turning through a pop shove-it in midair.',
      ),
      lesson(
        frontside,
        'frontside-180',
        'Slow down a frontside 180 and follow the feet as they turn with the board and land switch.',
        'Blue shoes guide the skateboard through a frontside half turn.',
      ),
      lesson(
        backside,
        'backside-180',
        'Break down a backside 180 from the first wind-up to the switch landing.',
        'Blue shoes turn with a skateboard through a backside 180.',
      ),
      lesson(
        kickflip,
        'kickflip',
        'Watch the front foot flick the nose and the back foot catch the board. Scrub a 3D kickflip from any angle.',
        'Two blue shoes hover above the orange underside of a skateboard mid-kickflip.',
      ),
      lesson(
        heelflip,
        'heelflip',
        'Watch the front heel sweep off the nose and the board roll beneath it. Slow down a 3D heelflip and study each contact.',
        'Blue shoes separate above a skateboard turning through a heelflip.',
      ),
    ],
  },
  {
    name: 'Riding',
    lessons: [
      lesson(
        push,
        'push',
        'Study the first push, the return to the deck and the pivot into riding stance.',
        'One blue shoe points down the deck while the other pushes off the ground.',
      ),
      lesson(
        brake,
        'foot-brake',
        'Watch the front foot pivot and the back shoe lower beside the board to slow down.',
        'A blue shoe skims the ground beside a skateboard.',
      ),
      lesson(
        carve,
        'carve',
        'See how shifting your weight between toes and heels steers both trucks with all four wheels down.',
        'Two blue shoes lean the deck into a turn while the wheels stay on the ground.',
      ),
      lesson(
        kickturn,
        'kickturn',
        'Follow a small kickturn as the nose swings around the back wheels.',
        'The nose lifts just above the ground during a kickturn.',
      ),
      lesson(
        ticTac,
        'tic-tac',
        'Compare the two short pivots of a tic tac and see where the front wheels touch down.',
        'Blue shoes steer the nose of a skateboard from side to side.',
      ),
      lesson(
        hippie,
        'hippie-jump',
        'Practice a small jump off the grip while the board stays on all four wheels.',
        'Two blue shoes rise together above a level skateboard.',
      ),
    ],
  },
  {
    name: 'Grinds & slides',
    lessons: [
      lesson(
        fifty,
        '50-50',
        'Watch both trucks lock onto a low ledge and lift away together.',
        'A skateboard rides level on a white ledge with both trucks locked in.',
      ),
      lesson(
        five,
        '5-0',
        'Follow the back foot as the rear truck grinds and the front wheels lift.',
        'Blue shoes hold the nose above the ledge with the rear truck grinding.',
      ),
      lesson(
        nose,
        'nosegrind',
        'Balance over the front truck and lift the tail clear of the ledge.',
        'A skateboard balances on its front truck along a white ledge.',
      ),
      lesson(
        boardslide,
        'boardslide',
        'Follow the front truck over a low white rail and balance on the middle of the deck.',
        'Two blue shoes guide a skateboard into a boardslide on a round white rail.',
      ),
      lesson(
        lipslide,
        'lipslide',
        'Watch the back truck clear the rail before the deck settles into a lipslide.',
        'A skateboard turns tail first over a white flat bar beneath two blue shoes.',
      ),
    ],
  },
  {
    name: 'Grabs',
    lessons: [
      lesson(
        indy,
        'indy',
        'Watch the back hand reach between the knees and grip the toe edge of the board.',
        'A blue hand wraps around the toe edge of a skateboard between two blue shoes.',
      ),
      lesson(
        melon,
        'melon',
        'Follow the front hand around the lead knee to grab the heel edge in midair.',
        'A blue hand holds the heel edge of a skateboard between tucked legs.',
      ),
    ],
  },
];
export const pages = groups.flatMap((group) => group.lessons);
