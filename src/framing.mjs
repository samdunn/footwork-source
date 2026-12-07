import { V, halfWidth, grip, ply, axle, ride, wheelR } from './shape.mjs';

// Project the real rim and wheel envelope along camera-up. Framing is
// evaluated at the default scale first so intentional zoom still works.
const rim = [];
for (let i = 0; i < 64; i++) {
  const x = 40 * Math.cos((Math.PI * i) / 32);
  const z = halfWidth(x) * (i < 32 ? 1 : -1);
  const y = grip(x, z);
  rim.push(V(x, y, z), V(x, y - ply, z));
}
export function frameBoard(deck, up, target, baseWidth, aspect) {
  const localUp = up.clone().applyQuaternion(deck.rot.clone().invert());
  const wheels = axle * Math.abs(localUp.x) + 8.45 * Math.abs(localUp.z) + wheelR + 1.6 * Math.abs(localUp.z);
  const axleY = (wheelR - ride) * localUp.y;
  let low = axleY - wheels,
    high = axleY + wheels;
  for (const p of rim) {
    const height = p.dot(localUp);
    low = Math.min(low, height);
    high = Math.max(high, height);
  }
  const height = Math.max((1.12 * baseWidth) / aspect, (high - low) / 0.8);
  const center = target.clone().sub(deck.pos).dot(up);
  // Leave 9% below the wheels and 11% above the opposite kick.
  const aim = Math.min(low + 0.41 * height, Math.max(high - 0.39 * height, center));
  target.addScaledVector(up, aim - center);
  return height * aspect;
}
