# Footwork motion review

These are hand-keyed teaching examples. The foot tracks control position, heading, toe angle, bank, lift and forefoot flex. The grip solver samples the rubber against the deck. Two-bone inverse kinematics locates each knee. The artist sets the hip targets. Neither a camera nor a body estimation model drives the animation.

## Turning the board with the feet

I stepped through two slowed Befulious clips, counted from frame zero, and compared the visible events with the previous and revised Footwork poses. The source contains repeated frames and some foreshortening. This is a visual alignment of events. The millisecond times and angles are animation decisions.

| Event | [Frontside](https://befulious.com/tuto/flat/fs-180) | [Backside](https://befulious.com/tuto/flat/bs-180) |
| --- | --- | --- |
| Crouch and wind-up | 12–16 | 16–22 |
| Tail strike | about 17 | 24–25 |
| Rear shoe clears, then reconnects | 18–22 | 26–33 |
| Board levels | 24–27 | 33–35 |
| Original front wheels touch | about 33 | 40–41 |
| Second truck settles | about 36 | 42–43 |

The earlier clips reused the ollie shoe tracks and brought both trucks down together. The revision keys the ankles, hip lead and rear shoe return separately. Backside turns across the camera earlier. Frontside has a longer tail swing. From first contact to the second, the original nose axle stays planted. The model shows 148° at 634 ms to 180° at 730 ms for frontside, and 158° at 657 ms to 180° at 720 ms for backside. Landing flat after a full airborne rotation is also possible.

A [closer backside sequence](https://makeagif.com/gif/skateboard-trick-tipp-backside-180-ollie-deutschgerman-skatedeluxe-eIZjRl) shows the rear shoe separating after the pop and the nose wheels arriving first. The [frontside](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-fs-180-ollie/) and [backside](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/flat/how-to-bs-180-ollie/) photo sequences also help distinguish turn direction and body lead.

## Other beginner lessons

These short sequences, stills and wider views give less timing detail. The observations concern visible positions and contact order. No joint speeds or forces were measured.

| Lesson and reference | Finding and response |
| --- | --- |
| [Push](https://www.skateboardhere.com/push-on-a-skateboard.html) | The shoe travels farther behind the planted leg. Extended the push through toe-off before the return. |
| [Kickturn](https://www.skateboardhere.com/kickturn.html) and [Tic Tac](https://www.skateboardhere.com/tic-tac.html) | The body starts steering before the nose swings. Added hip lead and kept the rear axle planted. |
| [Manual](https://www.skateboardhere.com/manual.html) | Held balance on the rear truck with daylight under the tail. Kept the current small pitch corrections. The short sequence gives little evidence about entry timing. |
| [Shove-it](https://www.skateboardhere.com/shuvit.html) | The overhead sequence shows the back foot drawing away while the front foot stays near the bolts. Kept the low spin and front-foot catch. |
| [Foot Brake](https://www.skateboardhere.com/stop-on-a-skateboard.html) | A still supports the forward-facing stance and shoe beside the board. The pressure and drag timing remain illustrative. |
| [Carve](https://tenor.com/view/carving-on-a-skateboard-minna-stess-skateboard-trick-skateboard-stunt-skateboarding-gif-26900957) | The wide bowl view shows banking through the turn. Kept the weight transfer and four-wheel contact. Individual ankle angles are hard to see. |
| [Hippie Jump](https://makeagif.com/gif/hippie-jump-Y8fmHc) | The feet separate from the rolling board and return without a tail pop. The short clip offers limited detail at the soles. |

## Grinds and grabs

The [50-50](https://befulious.com/tuto/grind-slide/fs50-50), [5-0](https://befulious.com/tuto/grind-slide/fs5-0) and [nosegrind](https://befulious.com/tuto/grind-slide/fs-nosegrind) clips informed which truck bears weight and which end lifts. All three lessons use the same low ledge and a small hop out to isolate the balance difference. The raised coping is sized for the model's hangers and wheels. The blue streak marks each supporting truck.

The [Indy](https://landthetrick.com/library/sk-indy) and [Melon](https://landthetrick.com/library/sk-melon) lessons demonstrate hand choice and edge placement. A partial arm, palm, thumb and jointed fingers reach a moving target on the deck. Melon opens from the heel side in Angle view. The grab arcs are instructional interpretations without full shoulder or elbow tracking.

[SAM 3D Body](https://github.com/facebookresearch/sam-3d-body) estimates a human mesh from a single image. It could seed joint positions, but a comparison with the skateboard would still need a separate deck track, consistent scale over time and contact checks. This review used no automatic body capture.

## Rail slides

The [boardslide](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/curb-rail/how-to-bs-boardslide/) and [lipslide](https://www.skatedeluxe.com/blog/en/trick-tips/skateboard/curb-rail/how-to-bs-lipslide/) examples both approach a low rail on the heel side. In the boardslide, the front truck crosses first. In the lipslide, the rider waits for the tail to rise before swinging the rear truck across. Both slide on the underside between the trucks and exit in the original stance.

The Cross marker selects the moment the crossing axle is centered over the bar. The Slide marker selects first contact with the deck. The rail travels relative to the camera, which stays with the rider. The animation uses a round bar 18 cm high and an exaggerated entry to make the difference visible.
