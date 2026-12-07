import * as T from 'three';
import { box, shadow, shadowTexture } from './geometry';
import { axle, ride, wheelR, V, ease } from './shape.mjs';
import { capHeight, capWidth, blockHeight, ledgeAt, lock, release } from './grinds.mjs';

// Shade in studio space so the far edge dissolves into the cyclorama.
// Faint moving joints make travel visible with a board-following camera.
function porcelain(cap) {
  return new T.ShaderMaterial({
    uniforms: { cap: { value: cap } },
    vertexShader: `
      varying vec3 world, n, local; varying float screenX;
      void main(){
        vec4 p = modelMatrix*vec4(position,1.);
        world=p.xyz; local=position; n=normal;
        gl_Position=projectionMatrix*viewMatrix*p;
        screenX=gl_Position.x/gl_Position.w;
      }`,
    fragmentShader: `
      varying vec3 world, n, local; varying float screenX;
      uniform bool cap;
      void main(){
        vec3 N=normalize(n);
        float seam = abs(mod(local.x+13.,42.)-21.);
        float shade = .055+.095*(1.-N.y)+.065*N.x;
        shade+=.10*exp(-.4*max(0.,world.y));
        if(cap) shade+=.075-.04*N.z;
        else shade+=.07*(1.-smoothstep(.04,.34+fwidth(seam),seam));
        float fade=1.-smoothstep(33.,98.,abs(world.x));
        fade*=1.-smoothstep(13.,56.,abs(world.z));
        fade*=1.-smoothstep(.77,1.,abs(screenX));
        gl_FragColor=vec4(1.-vec3(1.08,.97,.76)*shade*fade,1.);
        #include <colorspace_fragment>
      }`,
  });
}
export function makeLedge(scene, blur) {
  const root = new T.Group();
  scene.add(root);
  const length = 372;
  box(root, porcelain(false), -length / 2, blockHeight / 2, -15.7, length, blockHeight, 36, 0.55);
  box(
    root,
    porcelain(true),
    -length / 2,
    (capHeight + blockHeight) / 2,
    0,
    length,
    capHeight - blockHeight,
    capWidth,
    0.32,
  );
  const trail = shadowTexture('80,128,233');
  const patches = [-1, 1].map((side) => {
    const shade = shadow(scene, blur);
    const mark = shadow(scene, trail);
    return { side, shade, mark, point: V(side * axle, wheelR - ride, 0) };
  });
  return (ms, grind, deck) => {
    root.visible = !!grind;
    const { end, z } = ledgeAt(ms);
    root.position.set(end, 0, z);
    for (const { side, shade, mark, point } of patches) {
      shade.visible = mark.visible = false;
      if (!grind) continue;
      const center = point.clone().applyQuaternion(deck.rot).add(deck.pos);
      const weight = ease(490, lock, ms) * (1 - ease(release, 1170, ms));
      if (!weight || center.x > end) continue;
      shade.visible = true;
      shade.position.set(center.x, capHeight + 0.02, z);
      shade.scale.set(23, capWidth, 1);
      shade.material.opacity = 0.65 * weight * (1 - ease(1.27, 11, center.y - capHeight));
      if (grind.side && grind.side !== side) continue;
      mark.visible = ms >= lock && ms <= release;
      mark.position.set(center.x - 5, capHeight - 1, z + capWidth / 2 + 0.02);
      mark.rotation.x = 0;
      mark.scale.set(24, 2.5, 1);
      mark.material.opacity = 0.86 - 0.36 * ease(lock, lock + 140, ms);
    }
  };
}
