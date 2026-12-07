import * as T from 'three';
import { V } from './shape.mjs';
import { bendSole } from './rig.mjs';

// Add wire passes only on first use. They reuse the original vertex buffers,
// transforms and flex uniforms, including the moving shins and grab fingers.
export function makeWires(roots) {
  const overlays = [];
  const materials = new Map();
  function wire(source) {
    if (materials.has(source)) return materials.get(source);
    const rider = source.isShaderMaterial;
    const faded = source.userData.fadeLimb;
    const mat = new T.ShaderMaterial({
      wireframe: true,
      transparent: true,
      depthWrite: false,
      side: T.FrontSide,
      uniforms: rider ? source.uniforms : {},
      vertexShader: rider
        ? source.vertexShader
        : `
        void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
        ${rider ? 'uniform float alpha;' : ''}
        ${faded ? 'varying vec2 tc;' : ''}
        void main(){
          float a=${rider ? 'alpha*.35' : '.27'};
          ${faded ? 'a*=1.-smoothstep(.09,.72,tc.y);' : ''}
          gl_FragColor=vec4(${rider ? 'vec3(.023,.064,.23)' : 'vec3(.32,.62,1.)'},a);
          #include <colorspace_fragment>
        }`,
    });
    materials.set(source, mat);
    return mat;
  }
  return (visible) => {
    if (visible && !overlays.length) {
      const sources = [];
      for (const root of roots)
        root.traverse((o) => {
          if (o.isMesh) sources.push(o);
        });
      for (const source of sources) {
        const pass = new T.Mesh(source.geometry, wire(source.material));
        pass.layers.mask = source.layers.mask;
        pass.frustumCulled = source.frustumCulled;
        pass.renderOrder = 6;
        source.add(pass);
        overlays.push(pass);
      }
    }
    for (const pass of overlays) pass.visible = visible;
  };
}

// The leg is driven by the actual two-bone solver. The heel, hinge bar
// and toe tip are landmarks in the same deformable frame as the sole.
export function rigPoints(foot, knee) {
  const point = (x, y, z) =>
    bendSole(V(x, y, z), foot.flex)
      .applyQuaternion(foot.rot)
      .add(foot.pos);
  return [
    foot.ankle,
    point(0, 1.5, -10.7),
    point(0, 1, 5.5),
    point(0, 1.5, 12.3),
    point(-4, 1, 5.5),
    point(4, 1, 5.5),
    ...(knee ? [knee, knee.clone().lerp(foot.hip, 0.45)] : []),
  ];
}
export function makeSkeleton(container) {
  const ns = 'http://www.w3.org/2000/svg';
  function add(parent, tag, attrs) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  }
  const layer = add(container, 'svg', { class: 'skeleton', 'aria-hidden': true });
  layer.style.display = 'none';
  const chains = [0, 1].map(() => {
    const edge = add(layer, 'path', { stroke: '#142652', 'stroke-width': 5 });
    const bone = add(layer, 'path', { stroke: '#fff8d6', 'stroke-width': 2.3 });
    const dots = [5, 3.5, 4.5, 3.5, 2.2, 2.2, 5].map((r, i) =>
      add(layer, 'circle', { r, fill: [0, 2, 6].includes(i) ? '#ffe26c' : '#fff' }),
    );
    return { edge, bone, dots };
  });
  return (enabled, feet, knees, camera, goofy, w, h) => {
    layer.style.display = enabled ? 'block' : 'none';
    if (!enabled) return;
    layer.style.transform = goofy ? 'scaleX(-1)' : '';
    feet.forEach((foot, i) => {
      const pts = rigPoints(foot, knees[i]).map((p) => {
        const v = p.clone().project(camera);
        return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
      });
      const [ankle, heel, ball, toe, a, b, knee, thigh] = pts;
      const path =
        (knee ? 'M' + thigh + 'L' + knee + 'L' : 'M') +
        ankle +
        'L' +
        heel +
        'L' +
        ball +
        'L' +
        toe +
        'M' +
        ankle +
        'L' +
        ball +
        'M' +
        a +
        'L' +
        b;
      const { edge, bone, dots } = chains[i];
      edge.setAttribute('d', path);
      bone.setAttribute('d', path);
      dots.forEach((dot, j) => {
        dot.style.display = pts[j] ? '' : 'none';
        if (pts[j]) {
          dot.setAttribute('cx', pts[j][0]);
          dot.setAttribute('cy', pts[j][1]);
        }
      });
    });
  };
}
