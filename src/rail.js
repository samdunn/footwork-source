import * as T from 'three';
import { box, cyl, shadow } from './geometry';
import { ease } from './shape.mjs';
import { contact, release, railHeight, railRadius } from './slides.mjs';

// A white powder-coated flat bar. Shade and fade in the same studio
// coordinates as the ledge, with a small blue reflection at deck contact.
function enamel(bar) {
  return new T.ShaderMaterial({
    uniforms: { bar: { value: bar }, touch: { value: 0 } },
    vertexShader: `
      varying vec3 world, normalWorld;
      varying float screenX;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        normalWorld=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        screenX=gl_Position.x/gl_Position.w;
      }`,
    fragmentShader: `
      uniform float touch;
      uniform bool bar;
      varying vec3 world, normalWorld;
      varying float screenX;
      void main(){
        vec3 n=normalize(normalWorld);
        float key=dot(n,normalize(vec3(-.42,.8,.45)));
        float shade=.22-.155*key-.042*pow(max(key,0.),12.);
        shade+=.08*exp(-world.y*.7);
        float fade=(1.-smoothstep(40.,95.,abs(world.x)))*(1.-smoothstep(.75,1.,abs(screenX)));
        vec3 color=1.-vec3(1.12,.99,.78)*shade;
        if(bar){
          float dx=(world.x+10.)/13.;
          float band=exp(-dx*dx)*smoothstep(-.25,.7,n.y);
          color=mix(color,vec3(.19,.41,.94),touch*band);
        }
        gl_FragColor=vec4(mix(vec3(1.),color,fade),1.);
        #include <colorspace_fragment>
      }`,
  });
}
export function makeRail(scene, blur) {
  const group = new T.Group();
  scene.add(group);
  const length = 336,
    y = railHeight - railRadius;
  const bar = enamel(true),
    supports = enamel(false);
  const tube = cyl(group, bar, -length / 2, y, 0, railRadius, length, 48);
  tube.rotation.z = Math.PI / 2;
  const bases = [];
  for (let i = 0; i < 5; i++) {
    const x = -11 - (i * (length - 22)) / 4;
    cyl(group, supports, x, y / 2, 0, 1.94, y, 32);
    box(group, supports, x, 0.47, 0, 7, 0.94, 23, 0.45);
    const pad = shadow(group, blur);
    pad.position.set(x, 0.025, 0);
    pad.scale.set(23, 41, 1);
    bases.push(pad);
  }
  return (ms, rail) => {
    group.visible = !!rail;
    if (!rail) return;
    const { end, z } = rail.railAt(ms);
    group.position.set(end, 0, z);
    bar.uniforms.touch.value =
      ms < contact || ms > release ? 0 : 0.84 - 0.32 * ease(contact, contact + 145, ms);
    for (const pad of bases) pad.material.opacity = 0.29 * (1 - ease(30, 79, Math.abs(end + pad.position.x)));
  };
}
