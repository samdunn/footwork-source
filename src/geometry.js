import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { V } from './shape.mjs';

export function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export const material = (color, roughness = 0.48, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
export const box = (p, m, x, y, z, w, h, d, r) => mesh(p, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
export const cyl = (p, m, x, y, z, r, h, n = 32, r2 = r) =>
  mesh(p, new T.CylinderGeometry(r, r2, h, n), m, x, y, z);
export function tube(p, m, points, r, segments = 24) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, r, 10, false), m);
}
export function surface(nx, ny, sample, reverse = false) {
  const pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const u = i / nx,
        v = j / ny;
      pos.push(...sample(u, v));
      uv.push(u, v);
      if (i && j) {
        const b = j * (nx + 1) + i,
          a = b - nx - 1;
        if (reverse) idx.push(a - 1, b - 1, a, a, b - 1, b);
        else idx.push(a - 1, a, b - 1, b - 1, a, b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export function canvasMap(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
export function shadowTexture(rgb = '25,18,25') {
  return canvasMap(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const s of [0, 0.12, 0.3, 0.5, 0.7, 0.9, 1])
      g.addColorStop(s, 'rgba(' + rgb + ',' + (1 - s * s) ** 3 + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export function shadow(p, map) {
  const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  const o = mesh(p, new T.PlaneGeometry(1, 1), m);
  o.rotation.x = -Math.PI / 2;
  o.renderOrder = -4;
  return o;
}
export function orient(o, start, end) {
  o.position.lerpVectors(start, end, 0.5);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), end.clone().sub(start).normalize());
  o.scale.y = start.distanceTo(end);
}
