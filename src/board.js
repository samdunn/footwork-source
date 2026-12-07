import { artwork, wheels } from './finishes';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  V,
  axle,
  truckCenter,
  boltOffset,
  deckRadius,
  ride,
  wheelR,
  grip,
  halfWidth,
  ply,
  rad,
} from './shape.mjs';
import { mesh, material, box, cyl, surface, canvasMap, orient } from './geometry';

function finishes() {
  let seed = 854;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const tape = material(0xffffff, 0.89);
  tape.map = canvasMap(2048, 512, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const c = 17 + rand() * 41 + rand() ** 12 * 60;
      img.data.set([c, c + 1, c + 6, 255], i);
    }
    ctx.putImageData(img, 0, 0);
  });
  tape.bumpMap = tape.map;
  tape.bumpScale = 0.032;
  const lacquer = material(0xffffff, 0.75);
  const grainSeed = seed;
  function finish(ctx, w, h, index) {
    seed = grainSeed;
    artwork(ctx, w, h, index);
    for (let i = 0; i < 1500; i++) {
      const y = rand() * h,
        x = rand() * (w + 500) - 500;
      ctx.strokeStyle = rand() < 0.5 ? '#76100013' : '#ffbd701c';
      ctx.lineWidth = rand() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 125, y - 3, x + 240, y + 4, x + 300 + rand() * 480, y + rand() * 5);
      ctx.stroke();
    }
    for (const sign of [-1, 1]) {
      const g = ctx.createRadialGradient(
        w * (0.5 + sign * 0.282),
        h / 2,
        5,
        w * (0.5 + sign * 0.282),
        h / 2,
        145,
      );
      g.addColorStop(0, '#4c060074');
      g.addColorStop(1, '#4c060000');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
  lacquer.map = canvasMap(1536, 384, (ctx, w, h) => finish(ctx, w, h, 0));
  let current = 0;
  function setDeck(index) {
    if (index === current) return;
    current = index;
    const c = lacquer.map.image;
    finish(c.getContext('2d'), c.width, c.height, index);
    lacquer.map.needsUpdate = true;
  }
  const rim = material(0xffeacc, 0.43);
  rim.map = canvasMap(32, 256, (c, w, h) => {
    for (const [a, color] of [
      [0, '#ff460b'],
      [0.08, '#ffc779'],
      [0.24, '#ba6732'],
      [0.27, '#ffe0a0'],
      [0.42, '#ff5120'],
      [0.66, '#ffda89'],
      [0.82, '#ab6c35'],
      [0.85, '#ffe19e'],
      [0.96, '#282431'],
    ]) {
      c.fillStyle = color;
      c.fillRect(0, h * (1 - a), w, -h);
    }
  });
  return { tape, lacquer, rim, setDeck };
}
function deck(parent) {
  const { tape, lacquer, rim, setDeck } = finishes();
  function face(bottom) {
    const g = surface(
      160,
      38,
      (u, v) => {
        const x = 40 * Math.sin((u - 0.5) * Math.PI),
          z = (v * 2 - 1) * halfWidth(x);
        return [x, grip(x, z) - (bottom ? ply : 0), z];
      },
      !bottom,
    );
    const { position, uv } = g.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, 0.5 + position.getX(i) / 80, 0.5 + position.getZ(i) / (2 * deckRadius));
    return mesh(parent, g, bottom ? lacquer : tape);
  }
  const top = face(false);
  face(true);
  // A rolled lip wraps the seven laminate bands around both kicks.
  const edge = surface(
    320,
    16,
    (u, v) => {
      const angle = 2 * Math.PI * u,
        x = 40 * Math.cos(angle);
      const z = (u < 0.5 ? 1 : -1) * halfWidth(x);
      const bevel = 0.12 * Math.min(1, Math.sin(Math.PI * v) * 2.5);
      return [x + (bevel * x) / 40, grip(x, z) - (1 - v) * ply, z + (bevel * z) / 10.4];
    },
    true,
  );
  rim.side = T.DoubleSide;
  mesh(parent, edge, rim);
  return { top, setDeck };
}
function wheel(p, x, z, metal, dark, nut, tire) {
  const s = Math.sign(z),
    y = wheelR - ride;

  const profile = [
    [0.85, -1.3],
    [1.08, -1.31],
    [1.32, -1.58],
    [2.01, -1.58],
    [2.44, -1.46],
    [2.75, -1.18],
    [2.85, -0.76],
    [2.85, 0.76],
    [2.75, 1.18],
    [2.44, 1.46],
    [2.01, 1.58],
    [1.37, 1.58],
    [1.2, 1.51],
    [1.09, 1.31],
    [1.07, 0.95],
    [0.85, 0.93],
    [0.85, -1.3],
  ];
  const geo = new T.LatheGeometry(
    new T.SplineCurve(profile.map(([a, b]) => new T.Vector2(a, b))).getPoints(32),
    48,
  );
  const colors = [];
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const r = Math.hypot(geo.attributes.position.getX(i), geo.attributes.position.getZ(i));
    const c = T.MathUtils.smoothstep(r, 0.94, 1.52) * 0.74 + 0.26;
    colors.push(c, c, c);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));

  mesh(p, geo, tire, x, y, z).rotation.x = (s * Math.PI) / 2;
  for (const [m, r, d, off, n] of [
    [dark, 1.085, 0.4, 1.08, 36],
    [metal, 0.98, 0.18, 1.26, 36],
    [dark, 0.79, 0.17, 1.31, 32],
    [nut, 0.63, 0.44, 1.47, 6],
    [metal, 0.34, 0.1, 1.7, 24],
  ]) {
    cyl(p, m, x, y, z + s * off, r, d, n).rotation.x = Math.PI / 2;
  }
}
function truck(p, s, tire) {
  const x = axle * s,
    y = wheelR - ride;
  const steel = material(0xaba9a6, 0.29, 0.89),
    cast = material(0xb5b3b1, 0.31, 0.81),
    nut = material(0xe3ded5, 0.21, 0.88),
    dark = material(0x383537, 0.47, 0.63);
  const mount = s * truckCenter;
  box(p, dark, mount, -1.16, 0, 7.85, 0.25, 5.87, 0.12);
  box(p, cast, mount, -1.53, 0, 7.74, 0.64, 5.8, 0.32);
  for (const dx of [-boltOffset, boltOffset])
    for (const dz of [-2.06, 2.06]) {
      const bx = mount + dx,
        gy = grip(bx, dz);
      cyl(p, dark, bx, gy + 0.024, dz, 0.51, 0.082);
      cyl(p, steel, bx, gy + 0.073, dz, 0.455, 0.042);
      for (const a of [0, Math.PI / 2])
        mesh(p, new T.BoxGeometry(0.59, 0.024, 0.109), dark, bx, gy + 0.1, dz).rotation.y = a + dx * dz;
      cyl(p, dark, bx, -1.85, dz, 0.57, 0.13);
      cyl(p, steel, bx, -2.1, dz, 0.48, 0.44, 6);
      cyl(p, dark, bx, -2.33, dz, 0.28, 0.05);
    }
  // Cast hanger, pivot arm, kingpin, bushings and axle.
  const steering = new T.Group();
  steering.position.x = x;
  p.add(steering);
  const moving = new T.Group();
  moving.position.x = -x;
  steering.add(moving);
  const hanger = mesh(
    moving,
    new T.LatheGeometry(
      [
        [0, -7],
        [0.76, -7],
        [0.82, -6],
        [0.98, -4.3],
        [1.22, -2.6],
        [1.27, 0],
        [1.22, 2.6],
        [0.98, 4.3],
        [0.82, 6],
        [0.76, 7],
        [0, 7],
      ].map((a) => new T.Vector2(...a)),
      40,
    ),
    cast,
    x,
    y,
    0,
  );
  hanger.rotation.x = Math.PI / 2;
  orient(cyl(p, cast, 0, 0, 0, 1.26, 1, 32, 0.76), V(mount + s * 2.55, -1.76, 0), V(x, y, 0));
  box(moving, cast, x - s * 0.85, y + 0.34, 0, 3.2, 1.72, 4.1, 0.82);
  const pin = new T.Group();
  p.add(pin);
  pin.position.set(mount - s * 1.12, -1.76, 0);
  pin.rotation.z = -s * 10 * rad;
  const gum = material(0xeba644, 0.54);
  for (const [m, r, h, d, n] of [
    [steel, 1.6, 0.31, 0.23, 32],
    [gum, 1.49, 1.6, 1.13, 32],
    [cast, 1.88, 1.19, 2.48, 32],
    [gum, 1.36, 1.03, 3.61, 32],
    [steel, 1.39, 0.23, 4.23, 32],
    [dark, 1, 0.12, 4.4, 32],
    [nut, 0.94, 0.74, 4.78, 6],
    [cast, 0.51, 0.12, 5.2, 24],
  ]) {
    cyl(pin, m, 0, -d, 0, r, h, n);
  }
  for (const side of [-1, 1]) wheel(moving, x, side * 8.45, steel, dark, nut, tire);
  return steering;
}
// Batch rigid siblings only. Each hanger still pivots independently.
function batchHardware(parent) {
  const batches = new Map();
  for (const part of parent.children) {
    if (part.isGroup) batchHardware(part);
    if (!part.isMesh || !part.geometry.index || part.material.vertexColors) continue;
    if (!batches.has(part.material)) batches.set(part.material, []);
    batches.get(part.material).push(part);
  }
  for (const [mat, parts] of batches) {
    if (parts.length < 2) continue;
    const merged = mergeGeometries(parts.map((part) => {
      part.updateMatrix();
      return part.geometry.applyMatrix4(part.matrix);
    }));
    parent.remove(...parts);
    mesh(parent, merged, mat);
  }
}

export function buildBoard() {
  const root = new T.Group();
  root.name = 'Maple deck';
  const { top, setDeck } = deck(root);
  const tire = material(wheels[0][1], 0.46);
  tire.vertexColors = true;
  const trucks = [truck(root, -1, tire), truck(root, 1, tire)];
  batchHardware(root);
  return {
    root,
    top,
    trucks,
    customize(design, color) {
      setDeck(design);
      tire.color.set(wheels[color][1]);
    },
  };
}
