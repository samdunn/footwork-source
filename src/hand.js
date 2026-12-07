import * as T from 'three';
import { V, mix, rad } from './shape.mjs';
import { mesh, surface } from './geometry';
import { resin } from './rider';
import { handAt } from './grabs.mjs';

// Build in the wrist's local frame with Y up and Z pointing out from
// the rail. The entire hierarchy follows the deck as it pitches.
export function makeHand(board) {
  const root = new T.Group();
  board.add(root);
  const skin = resin(0x7597fa),
    arm = resin(0x83a2ff, 0.96, true);
  skin.side = arm.side = T.FrontSide;
  const sphere = new T.SphereGeometry(1, 24, 16);
  const oval = (parent, x, y, z, w, h, d) => {
    const piece = mesh(parent, sphere, skin, x, y, z);
    piece.scale.set(w, h, d);
    return piece;
  };
  const palm = oval(root, 0, 4.65, 2.46, 4.04, 4.57, 1.88);
  palm.rotation.x = 0.09;
  const thenar = oval(root, 1.85, 4.98, 1.68, 2.06, 3.52, 1.58);
  thenar.rotation.x = 0.33;
  const wrist = oval(root, 0, 8.4, 2.94, 3.05, 3.2, 2.42);
  wrist.rotation.x = 0.11;
  const forearm = mesh(
    root,
    surface(
      34,
      28,
      (u, v) => {
        const a = u * 2 * Math.PI,
          r = 2.86 + 2.42 * Math.sin(v * Math.PI * 0.74);
        return [Math.cos(a) * r, v * 42, Math.sin(a) * r * 0.85];
      },
      true,
    ),
    arm,
    0,
    8.35,
    2.95,
  );
  forearm.renderOrder = 4;
  const fingers = [];
  for (const [i, x] of [-2.86, -1.02, 0.94, 2.82].entries()) {
    const r = [0.81, 0.93, 0.99, 0.91][i];
    const knuckle = new T.Group();
    knuckle.position.set(x, 2.53, 2.27);
    root.add(knuckle);
    let joint = knuckle;
    const joints = [];
    for (const length of [5.03, [2.32, 3.05, 3.32, 3][i], [1.63, 2.1, 2.22, 2.07][i]]) {
      joints.push(joint);
      oval(joint, 0, 0, 0, r, r, r);
      mesh(joint, new T.CylinderGeometry(r, r * 0.94, length, 16), skin, 0, -length / 2, 0);
      const next = new T.Group();
      joint.add(next);
      next.position.y = -length;
      joint = next;
    }
    oval(joint, 0, 0, 0, r * 0.94, r * 0.95, r * 0.94);
    fingers.push(joints);
  }
  const thumb = new T.Group();
  root.add(thumb);
  thumb.position.set(2.74, 4.92, 1.63);
  oval(thumb, 0, -1.86, 0, 1.25, 2.97, 1.3);
  const tip = oval(thumb, 0, -4.55, -0.54, 1.09, 2.05, 1.08);
  tip.rotation.x = 0.48;
  return (ms, edge, top) => {
    root.visible = !!edge;
    if (!edge) return;
    const { pos, curl, reach, opacity } = handAt(ms, edge);
    root.visible = opacity > 0;
    if (!root.visible) return;
    root.position.copy(pos);
    root.scale.z = edge;
    root.rotation.z = rad * edge * (1 - reach) * 17;
    skin.uniforms.alpha.value = opacity * 0.97;
    arm.uniforms.alpha.value = opacity * 0.95;
    forearm.visible = !top;
    forearm.rotation.z = rad * edge * (edge > 0 ? 19 : 30);
    forearm.rotation.x = rad * (edge > 0 ? -7 : 14);
    for (const [i, [base, middle, distal]] of fingers.entries()) {
      base.rotation.x = rad * mix(-12, 5, curl);
      base.rotation.z = rad * (i - 1.5) * (1 - curl) * 6;
      middle.rotation.x = rad * mix(24, 76, curl);
      distal.rotation.x = rad * mix(14, 13, curl);
    }
    thumb.rotation.x = rad * mix(25, 36, curl);
    thumb.rotation.z = rad * mix(29, 8, curl);
  };
}
