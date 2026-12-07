import * as T from 'three';
import { rad } from './shape.mjs';

// Stationary footprints in world space. A white crest cuts through the
// contact shadow and a cool penumbra keeps it visible over white paper.
export function makeImpacts(scene) {
  const plane = new T.PlaneGeometry(48, 64);
  const rings = Array.from({ length: 3 }, () => {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { age: { value: 0 }, halfLength: { value: 0 } },
      vertexShader: `
        varying vec2 ground;
        void main() {
          ground = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 ground;
        uniform float age, halfLength;
        void main() {
          float wave = 7.0 + 11.0 * (1.0 - pow(1.0-age,2.));
          float r = length(vec2(ground.x,ground.y*wave/(wave+halfLength)));
          float delta = abs(r-wave);
          float aa = max(0.12, fwidth(r)*0.65);
          float crest = 1.0-smoothstep(0.46-aa,0.46+aa,delta);
          float halo = 1.0-smoothstep(0.7,2.65+aa,delta);
          float inner = 1.0-smoothstep(0.1,1.15+aa,abs(r-wave*0.62));
          float alpha = max(crest,0.63*halo+0.38*inner)*(1.0-smoothstep(0.04,1.,age));
          vec3 ink = mix(vec3(0.25,0.41,0.84),vec3(1.),crest);
          gl_FragColor = vec4(ink,alpha);
          #include <colorspace_fragment>
        }`,
    });
    const ring = new T.Mesh(plane, material);
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = -2;
    scene.add(ring);
    return ring;
  });
  return (ms, elevation, impacts) => {
    rings.forEach((ring, i) => {
      const hit = impacts[i];
      if (!hit) {
        ring.visible = false;
        return;
      }
      ring.material.uniforms.halfLength.value = hit.halfLength;
      const age = (ms - impacts[i].time) / impacts[i].duration;
      ring.visible = age >= 0 && age < 1;
      if (!ring.visible) return;
      ring.position.set(impacts[i].x, 0.065, impacts[i].z);
      ring.material.uniforms.age.value = age;
      // Keep a thin ellipse readable even when viewing the floor edge-on.
      const tilt = Math.max(0, 12 - Math.abs(elevation)) * Math.sign(elevation || 1);
      ring.rotation.set((tilt - 90) * rad, hit.yaw || 0, 0, 'YXZ');
    });
  };
}
