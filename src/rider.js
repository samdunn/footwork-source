import { solveKnee } from './rig.mjs';
import * as T from 'three';
import { V, ease, mix, curve, shoeProfile, width, spring, offset } from './shape.mjs';
import { surface, mesh, tube } from './geometry.js';

// Broad softbox highlights and a blue rim keep the frosted resin readable over
// both black grip and white paper. Fade the shins by distance from the ankle.
export function resin(color, opacity = 1, leg = false) {
  return new T.ShaderMaterial({
    userData: { fadeLimb: leg },
    uniforms: {
      contact: { value: new T.Vector3() },
      flex: { value: 0 },
      tint: { value: new T.Color(color) },
      alpha: { value: opacity },
    },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: true,
    forceSinglePass: true,
    vertexShader: `
      varying vec3 shoePoint; varying vec3 N; varying vec3 eye; varying vec2 tc;
      uniform float flex;
      void main(){
        vec3 pos=position, n=normal;
        ${
          leg
            ? ''
            : `
          // Same pivot and blend as bendSole, shared by the sole, upper and laces.
          float a=flex*smoothstep(3.,8.,pos.z);
          mat2 joint=mat2(cos(a),-sin(a),sin(a),cos(a));
          vec2 pivot=vec2(1.,5.5);
          pos.yz=pivot+joint*(pos.yz-pivot);
          n.yz=joint*n.yz;
        `
        }
        shoePoint=position; N=normalMatrix*n; tc=uv;
        vec4 p=modelViewMatrix*vec4(pos,1.);
        eye=-p.xyz;gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 shoePoint; varying vec3 N; varying vec3 eye; varying vec2 tc;
      uniform vec3 contact; uniform vec3 tint;uniform float alpha;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 v=normalize(eye);
        float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
        float key=dot(n,normalize(vec3(-.55,.85,.52)));
        float bounce=dot(n,normalize(vec3(.8,.4,-.5)));
        float spec=pow(max(dot(n,normalize(vec3(-.55,.85,.52)+v)),0.),19.);
        vec3 c=tint*(.34+.76*smoothstep(-.56,1.,key)+.18*max(bounce,0.));
        c+=vec3(.26,.33,.57)*(.58*rim+.72*spec+.43*pow(max(bounce,0.),5.));
        float opacity=alpha;
        ${
          leg
            ? `
          c=c*.78+vec3(.058,.09,.19);
          c=mix(c,vec3(.76,.83,1.),.72*smoothstep(.12,.78,tc.y));
          opacity*=1.-smoothstep(.09,.72,tc.y);
        `
            : `
          // At very low angles the grip disappears behind the rubber.
          float nearToe=1.-smoothstep(2.,9.,distance(shoePoint.xz,contact.xy));
          float lip=1.-smoothstep(0.35,2.1,shoePoint.y);
          c+=vec3(.48,.58,.7)*nearToe*lip*contact.z;
        `
        }
        gl_FragColor=vec4(c,opacity);
        #include <colorspace_fragment>
      }`,
  });
}
const crown = (z) => curve(shoeProfile, z, 2);
const longitudinal = (v) => -13.999 * Math.cos(Math.PI * v);
const edgeHeight = (z) => spring(z) + 2.05 - 0.3 * ease(9, 14, z);
function upperY(z, f) {
  return mix(edgeHeight(z) - 0.36, crown(z), Math.sqrt(Math.max(0, 1 - Math.abs(f) ** 2.6)));
}
export function makeShoe(side) {
  const root = new T.Group();
  root.name = side > 0 ? 'Front shoe' : 'Back shoe';
  const sole = resin(0x6386f0, 0.96),
    upper = resin(0x597dee, 0.93),
    trim = resin(0x839ffc, 0.94);
  const padding = resin(0x5478ea, 0.96),
    laces = resin(0x95b1ff, 0.99);
  // Swept rubber foxing with rounded top and bottom lips.
  const profile = [
    [0, 0],
    [0.9, 0],
    [0.97, 0.13],
    [1, 0.33],
    [1.007, 0.73],
    [0.997, 0.91],
    [0.97, 1],
    [0.92, 0.99],
    [0.89, 0.82],
  ];
  for (const s of [-1, 1]) {
    const g = surface(
      28,
      76,
      (u, v) => {
        const z = longitudinal(v),
          p = u * (profile.length - 1),
          i = Math.min(profile.length - 2, Math.floor(p));
        const [x, h] = profile[i].map((a, j) => mix(a, profile[i + 1][j], p - i));
        return [
          offset(z, side) + s * width(z) * x,
          mix(spring(z), edgeHeight(z), h),
          z - (1 - x) * 0.36 * Math.sign(z) * ease(12.6, 14, Math.abs(z)),
        ];
      },
      s < 0,
    );
    // Keep the rounded sidewall continuous at both ends of the toe box.
    mesh(root, g, sole).renderOrder = 2;
  }
  // A separate curved vamp and toe box sit inside the rim.
  mesh(
    root,
    surface(
      48,
      84,
      (u, v) => {
        const z = longitudinal(v),
          f = Math.sin((u - 0.5) * Math.PI);
        return [offset(z, side) + f * width(z) * 0.948, upperY(z, f), z];
      },
      true,
    ),
    upper,
  ).renderOrder = 3;
  // Molded herringbone on the outsole is visible as the front ankle extends.
  for (let j = -11; j < 12; j += 1.35) {
    const pts = [];
    for (let i = -4; i <= 4; i++) {
      const z = j + (0.68 * Math.abs(i)) / 4;
      pts.push(V(width(z) * 0.205 * i + offset(z, side), spring(z) - 0.01, z));
    }
    tube(root, padding, pts, 0.095, 10).renderOrder = 4;
  }
  // Side panels roll up into the eyestays.
  for (const s of [-1, 1]) {
    const seam = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48,
        z = mix(-12.5, 7, t);
      const f = 0.98 - 0.32 * ease(-8, -3, z) + 0.29 * ease(4, 7, z);
      seam.push(V(offset(z, side) + s * width(z) * 0.95 * f, upperY(z, f) + 0.01, z));
    }
    tube(root, trim, seam, 0.17, 48).renderOrder = 5;
    const piping = [];
    for (let i = 0; i <= 40; i++) {
      const z = mix(-11, 6, i / 40),
        f = 0.985 - 0.1 * Math.sin((Math.PI * i) / 40) ** 4;
      piping.push(V(offset(z, side) + s * width(z) * 0.95 * f, upperY(z, f), z));
    }
    tube(root, padding, piping, 0.11, 36).renderOrder = 5;
  }
  // Padded eyelet strips blend the laces into the upper.
  for (const s of [-1, 1]) {
    const panel = surface(14, 30, (u, v) => {
      const z = mix(-4.6, 6.25, v) + 0.6 * (1 - u);
      const f = 0.52 + u * 0.28;
      return [
        offset(z, side) + s * f * width(z) * 0.95,
        upperY(z, f) - 0.035 + 0.2 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
        z,
      ];
    });
    mesh(root, panel, trim).renderOrder = 5;
  }
  const collar = surface(64, 20, (u, v) => {
    const a = u * 2 * Math.PI,
      b = v * 2 * Math.PI;
    const x = Math.sin(a),
      z = Math.cos(a),
      r = Math.cos(b);
    return [
      (4.06 + 0.78 * r) * x,
      8.68 - 0.39 * z + 0.96 * Math.sin(b) + 0.33 * Math.cos(2 * a),
      -7.97 + (5.25 + 0.78 * r) * z,
    ];
  });
  mesh(root, collar, trim).renderOrder = 6;
  const tongue = surface(
    32,
    42,
    (u, v) => {
      const f = 2 * u - 1,
        z = mix(-5.25, 6.7, v) + f * f * 0.9;
      const pad = 0.86 * (1 - ease(-3, 6.8, z)) + 0.82 * (1 - ease(-5, -3.5, z));
      return [f * 3.17 + offset(z, side), upperY(z, f * 0.63) + pad - 0.42 * f ** 6, z];
    },
    true,
  );
  mesh(root, tongue, padding).renderOrder = 5;
  const lip = [];
  for (let i = -12; i <= 12; i++) {
    const f = i / 12,
      z = -5.25 + f * f * 0.9;
    lip.push(
      V(f * 3.17, upperY(z, f * 0.63) + 0.86 + 0.82 * (1 - ease(-5, -3.5, z)) - 0.42 * f ** 6, z),
    );
  }
  tube(root, trim, lip, 0.28, 26).renderOrder = 7;
  for (let i = 0; i < 5; i++) {
    const z = -3.22 + i * 2.01,
      w = 3.4 + 0.18 * Math.sin(i * 0.8),
      pts = [];
    for (let j = -10; j <= 10; j++) {
      const f = j / 10,
        zz = z + 0.32 * (1 - f * f);
      const height =
        upperY(zz, f * 0.63) + (0.86 * (1 - ease(-3, 6.8, zz)) + 0.53) * (1 - 0.94 * f ** 6);
      pts.push(V(offset(zz, side) + f * w, height - 0.51 * f ** 8, zz));
    }
    tube(
      root,
      padding,
      pts.map((p) => p.clone().add(V(0, -0.3, 0.12))),
      0.535,
      26,
    ).renderOrder = 7;
    tube(root, laces, pts, 0.54, 28).renderOrder = 8;
  }
  // Smooth the join of the mirrored rubber strips at the toe and heel.
  const [left, right] = root.children.map((o) => o.geometry);
  for (const j of [0, 76]) {
    for (let i = 0; i <= 28; i++) {
      const index = j * 29 + i;
      const a = left.attributes.normal,
        b = right.attributes.normal;
      const n = V().fromBufferAttribute(a, index).add(V().fromBufferAttribute(b, index)).normalize();
      a.setXYZ(index, n.x, n.y, n.z);
      b.setXYZ(index, n.x, n.y, n.z);
    }
  }
  const joint = { value: 0 };
  for (const mat of [sole, upper, trim, padding, laces]) mat.uniforms.flex = joint;
  root.userData.forefoot = joint;
  root.userData.contact = sole.uniforms.contact.value;
  return root;
}

export function makeLeg() {
  const around = 32,
    rings = 36;
  const geo = surface(around, rings, () => [0, 0, 0], true);
  const shin = new T.Mesh(geo, resin(0x83a2ff, 0.95, true));
  shin.material.side = T.FrontSide;
  shin.frustumCulled = false;
  shin.renderOrder = 4;
  const { position, normal } = geo.attributes;
  // Only the vertical UV is used for the fade. Join the last face to the
  // first vertex so normal calculation wraps smoothly around the calf.
  for (let i = 0; i < geo.index.count; i++) {
    const index = geo.index.getX(i);
    if (index % (around + 1) === around) geo.index.setX(i, index - around);
  }
  normal.setUsage(T.DynamicDrawUsage);
  position.setUsage(T.DynamicDrawUsage);
  function pose(ankle, hip, side, rot, yawBody) {
    const cuff = V(0, 1, 0).applyQuaternion(rot);
    const knee = solveKnee({ ankle, hip, side, yawBody });
    const path = new T.CatmullRomCurve3([
      ankle,
      ankle.clone().lerp(knee, 0.21),
      ankle.clone().lerp(knee, 0.7),
      knee,
      knee.clone().lerp(hip, 0.37),
    ]);
    const right = V(),
      forward = V(),
      axis = V(),
      center = V();
    for (let j = 0; j <= rings; j++) {
      const t = j / rings;
      path.getPoint(t, center);
      path.getTangent(t, axis);
      // Exit the opening along the cuff normal, then blend to the shin.
      const exit = ankle.clone().addScaledVector(cuff, t * 34);
      center.lerp(exit, 1 - ease(0.025, 0.27, t));
      axis.lerp(cuff, 1 - ease(0.025, 0.26, t)).normalize();
      right.crossVectors(axis, V(0, 0, 1)).normalize();
      forward.crossVectors(right, axis);
      const r =
        3.23 +
        0.81 * ease(0.04, 0.28, t) +
        1.06 * ease(0.21, 0.58, t) -
        0.91 * ease(0.6, 0.76, t) +
        1.4 * ease(0.76, 1, t);
      for (let i = 0; i <= around; i++) {
        const a = (i * Math.PI * 2) / around,
          cs = r * Math.cos(a),
          sn = r * 1.11 * Math.sin(a);
        position.setXYZ(
          j * (around + 1) + i,
          center.x + cs * right.x + sn * forward.x,
          center.y + cs * right.y + sn * forward.y,
          center.z + cs * right.z + sn * forward.z,
        );
      }
    }
    position.needsUpdate = true;
    geo.computeVertexNormals();
    return knee;
  }
  return { shin, pose };
}
