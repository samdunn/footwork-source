import { makeSkeleton, makeWires } from './inspection';
import { makeRail } from './rail';
import { frameBoard } from './framing.mjs';
import { makeHand } from './hand';
import { makeLedge } from './ledge';
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { V, rad, axle, ride, ease, clamp } from './shape.mjs';
import { buildBoard } from './board';
import { shadow, shadowTexture } from './geometry';
import { makeLeg, makeShoe } from './rider';
import { makeDirections } from './directions';
import { makeImpacts } from './impacts';
import { gripWave, truckRotation } from './rig.mjs';

const views = { Angle: [-22, 29], Top: [0, 90], Side: [0, 5] };
export function createStudio(canvas, guide, trick) {
  const drawDirections = makeDirections(canvas.parentNode.querySelector('.directions'));
  const anchors = [...guide.querySelectorAll('span')];
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0xffffff);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-50, 50, 35, -35, 0.1, 600);
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.035);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.41;
  room.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff9f2, 1.06);
  key.position.set(-32, 70, 46);
  const fill = new T.DirectionalLight(0xeef2ff, 0.52);
  fill.position.set(35, 40, -55);
  scene.add(key, fill, new T.HemisphereLight(0xffffff, 0xfff5ed, 0.32));
  const board = buildBoard();
  scene.add(board.root);
  // A dedicated layer shows only the deck and trucks. The lesson camera
  // stays untouched, even when previewing a finish in the middle of a flip.
  const preview = new T.OrthographicCamera(-50, 50, 35, -35, 0.1, 600);
  preview.layers.set(1);
  board.root.traverse((o) => o.layers.enable(1));
  scene.children.forEach((o) => {
    if (o.isLight) o.layers.enable(1);
  });
  preview.position.set(-46, -199, 94);
  preview.up.set(0, 0, 1);
  preview.lookAt(0, -2, 0);
  let inspectingBase = false;
  const poseHand = makeHand(board.root);
  const legs = [makeLeg(), makeLeg()],
    shoes = [makeShoe(-1), makeShoe(1)];
  scene.add(...legs.map((l) => l.shin), ...shoes);
  const drawRig = makeSkeleton(canvas.parentNode);
  const wires = makeWires([board.root, ...shoes, ...legs.map((l) => l.shin)]);
  const knees = [null, null];
  let rig = false;
  // Two local contact shadows follow the shoe soles on the curved grip.
  const contacts = [new T.Vector4(), new T.Vector4()];
  // The shader is compiled once, even when switching between clips
  // with two or three grip contacts.
  const waves = Array.from({ length: 3 }, () => new T.Vector4(0, 0, 0, 0));
  board.top.material.onBeforeCompile = (s) => {
    s.uniforms.waves = { value: waves };
    s.uniforms.soles = { value: contacts };
    s.vertexShader =
      'varying vec3 localDeck;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localDeck=position;');
    s.fragmentShader =
      `uniform vec4 waves[${waves.length}];uniform vec4 soles[2];varying vec3 localDeck;\n` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      for(int i=0;i<2;i++){
        vec4 q=soles[i];vec2 d=localDeck.xz-q.xy;
        float c=cos(q.z),s=sin(q.z);
        vec2 uv=mat2(c,s,-s,c)*d;
        float f=length(vec2(uv.x,max(0.,abs(uv.y)-7.4)));
        outgoingLight*=1.-.78*q.w*(1.-smoothstep(2.7,9.,f));
      }
      // A single soft crest in the grip material, clipped by the deck edge.
      for(int i=0;i<${waves.length};i++){
        vec4 wave=waves[i];
        if(wave.w<=0.) continue;
        float r=length(localDeck.xz-wave.xy);
        float d=abs(r-wave.z);
        float aa=max(0.08,0.65*fwidth(r));
        float crest=1.-smoothstep(0.16-aa,0.16+aa,d);
        float haze=1.-smoothstep(0.,1.4+aa,d);
        outgoingLight+=wave.w*(0.30*crest+0.075*haze)*vec3(.62,.77,1.);
      }
      #include <opaque_fragment>
    `,
      );
  };
  const blur = shadowTexture(),
    ambient = shadow(scene, blur),
    under = shadow(scene, blur);
  const impactPose = makeImpacts(scene);
  const placeRail = makeRail(scene, blur);
  const placeLedge = makeLedge(scene, blur);
  const stepShadow = shadow(scene, blur);
  const wheels = [];
  for (const x of [-axle, axle])
    for (const z of [-8.45, 8.45]) {
      wheels.push({ point: V(x, 2.85 - ride, z), patch: shadow(scene, blur) });
    }
  let preset = 'Angle';
  let ms = 0,
    goofy = false,
    az = -22,
    el = 29,
    aspect = 1,
    zoom = 1,
    playing = false;
  // A diagonal view separates both trucks when the deck is across the rail.
  const viewOffset = () => (preset !== 'Angle' ? 0 : trick.grab === -1 ? 180 : trick.rail ? -16 : 0);
  function draw() {
    if (inspectingBase) {
      board.root.position.set(0, 0, 0);
      board.root.quaternion.identity();
      board.trucks.forEach((truck) => truck.quaternion.identity());
      const width = Math.max(98, 54 * aspect);
      preview.left = -width / 2;
      preview.right = width / 2;
      preview.top = width / (2 * aspect);
      preview.bottom = -preview.top;
      preview.updateProjectionMatrix();
      renderer.render(scene, preview);
      return;
    }
    const { deck, feet } = trick.poseAt(ms);
    poseHand(ms, trick.grab, el >= 73);
    placeRail(ms, trick.rail);
    placeLedge(ms, trick.grind, deck);
    impactPose(ms, el, trick.impacts);
    for (const shoe of shoes) shoe.userData.contact.z = 0;
    trick.gripHits.forEach((hit, i) => {
      const wave = gripWave(hit, ms, waves[i]);
      if (wave.w > 0)
        shoes[hit.index].userData.contact.set(
          hit.rubber.x,
          hit.rubber.z,
          wave.w * (1 - ease(0, 55, ms - hit.time)),
        );
    });
    board.root.position.copy(deck.pos);
    board.root.quaternion.copy(deck.rot);
    for (const truck of board.trucks)
      truck.quaternion.copy(truckRotation(Math.sign(truck.position.x), deck.lean));
    const high = ease(ride, 45, deck.pos.y);
    for (const [i, f] of feet.entries()) {
      shoes[i].userData.forefoot.value = f.flex;
      shoes[i].position.copy(f.pos);
      shoes[i].quaternion.copy(f.rot);
      legs[i].shin.visible = el < 73;
      knees[i] = el < 73 ? legs[i].pose(f.ankle, f.hip, f.side, f.rot, f.yawBody) : null;
      contacts[i].set(f.local.x, f.local.z, f.yaw, 1 - ease(0, 11, f.lift));
    }
    stepShadow.visible = !!trick.stride;
    if (trick.stride) {
      const foot = feet[0];
      stepShadow.position.set(foot.pos.x, 0.045, foot.pos.z);
      stepShadow.scale.set(36, 16, 1);
      stepShadow.rotation.order = 'YXZ';
      stepShadow.rotation.y = foot.yaw - Math.PI / 2;
      stepShadow.material.opacity = 0.55 * (1 - ease(0, 12, foot.pos.y));
    }
    ambient.rotation.order = under.rotation.order = 'YXZ';
    ambient.rotation.y = under.rotation.y = deck.yaw;
    ambient.position.set(deck.pos.x, 0.01, deck.pos.z);
    ambient.scale.set(119 + high * 20, 47 + high * 26, 1);
    ambient.material.opacity = 0.24 - high * 0.12;
    // At the apex the true contact plane can be below the tight camera
    // crop. A soft shadow on the white sweep preserves a height cue.
    under.position.set(
      deck.pos.x - 5 * Math.sin(deck.pitch) * Math.cos(deck.yaw),
      0.02 + high * high * 20,
      1 + deck.pos.z,
    );
    under.scale.set(104 * Math.cos(deck.pitch), 27 - 7 * high, 1);
    under.material.opacity = 0.23 - 0.014 * high;
    for (const { point, patch } of wheels) {
      const truck = board.trucks[point.x < 0 ? 0 : 1];
      const p = point
        .clone()
        .sub(truck.position)
        .applyQuaternion(truck.quaternion)
        .add(truck.position)
        .applyQuaternion(deck.rot)
        .add(deck.pos);
      patch.position.set(p.x, 0.04, p.z);
      patch.scale.set(10, 8, 1);
      patch.material.opacity = 0.52 * (1 - ease(2.85, 10, p.y));
    }
    // The camera follows a portion of the jump so the contact point stays in
    // frame while the ground shadow falls away. No camera changes on seeking.
    // Show the grabbing side in the default angled view. Keep a custom
    // orbit and both orthographic teaching presets under user control.
    const angle = (az + viewOffset()) * rad,
      tilt = el * rad,
      over = ease(38, 90, el);
    const r = Math.cos(tilt);
    const lift = deck.pos.y - ride;
    const pop = trick.rideOn ? 0 : ease(103, 232, ms) * (1 - ease(264, 485, ms));
    const reach = trick.direction === 'heel' ? ease(152, 336, ms) * (1 - ease(412, 565, ms)) : 0;
    // Leave space below the tail while the ollie holds its steeper pitch.
    const tailRoom =
      trick.direction === 'slide' || trick.rail || trick.turn
        ? 5 * ease(140, 250, ms) * (1 - ease(345, 485, ms))
        : 0;
    const target = V(
      deck.pos.x * (trick.rideOn ? 1 : 0.6) - 4 * pop * over + 5 * reach - (trick.stride ? 5 : 0),
      ride + lift * 0.9 + (7.5 + 8 * high - 3 * pop + 8 * pop * high - tailRoom) * (1 - over),
      deck.pos.z + (-1.5 + 12 * reach) * over + (trick.stride ? 9 : 0),
    );
    // As the nose crosses toward the camera, fit its full projected length.
    const across = Math.abs(Math.sin(angle - deck.yaw) * Math.sin(tilt));
    const baseWidth = Math.max(
      trick.stride ? 115 : 0,
      (trick.stride ? 77 : trick.rideOn ? 65 : 0) * aspect,
      90 + 12 * pop * over + (9 * high + 9 * pop) * (1 - over),
      (55 + over * (10 * pop + 22 * reach) + (16 * high + 23 * pop) * (1 - over)) * aspect,
      (94 * across + 8 * Math.abs(Math.sin(deck.spin))) * aspect,
    );
    camera.up.set(-Math.sin(tilt) * Math.sin(angle), r, -Math.sin(tilt) * Math.cos(angle));
    // Give the knee joints headroom without changing a custom orbit.
    const extra = rig ? 1 - ease(47, 73, el) : 0;
    target.y += extra * 16;
    const span =
      frameBoard(deck, camera.up, target, Math.max(baseWidth, extra * 97 * aspect), aspect) / zoom;
    camera.left = -span / 2;
    camera.right = span / 2;
    camera.top = span / (aspect * 2);
    camera.bottom = -camera.top;
    camera.position
      .set(r * Math.sin(angle), Math.sin(tilt), r * Math.cos(angle))
      .multiplyScalar(240)
      .add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    drawDirections(ms, trick, feet, deck, camera, goofy, el, canvas.clientWidth, canvas.clientHeight);
    drawRig(rig, feet, knees, camera, goofy, canvas.clientWidth, canvas.clientHeight);
    guide.hidden = playing || el !== 90 || az !== 0 || ms > 76 || zoom !== 1;
    if (!guide.hidden) {
      feet.forEach((foot, i) => {
        const toe = trick.toeGuide === i;
        // The pushing stance puts the shoes one above the other in Top.
        // Anchor those labels outside the two soles, not between them.
        const anchor =
          trick.direction === 'push'
            ? V(-4, 0, i ? -10 : 6).add(foot.pos)
            : V(0, toe ? 2 : 8, toe ? 13.5 : -13.8)
                .applyQuaternion(foot.rot)
                .add(foot.pos);
        anchor.project(camera);
        anchors[i].style.left = (0.5 + anchor.x * (goofy ? -0.5 : 0.5)) * 100 + '%';
        anchors[i].style.top = (0.5 - anchor.y * 0.5) * 100 + '%';
      });
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (w * h))));
    renderer.setSize(w, h, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    setTrick(next) {
      trick = next;
      for (const wave of waves) wave.w = 0;
      guide.classList.toggle('push', next.direction === 'push');
      anchors.forEach((label, i) => {
        const toe = next.toeGuide === i;
        label.classList.toggle('toe', toe);
        label
          .querySelector('path')
          .setAttribute(
            'd',
            toe ? 'M62 24Q32 14 7 31M17 13 6 32 28 35' : 'M65 3Q14 10 11 58M2 44 11 59 24 47',
          );
      });
    },
    seek(time) {
      ms = time;
      draw();
    },
    settings({ stance, design, color, skeleton, wireframe }) {
      board.customize(design, color);
      rig = skeleton;
      wires(wireframe);
      goofy = stance === 'Goofy';
      canvas.style.transform = goofy ? 'scaleX(-1)' : '';
      guide.classList.toggle('mirror', goofy);
      draw();
    },
    playing(active) {
      playing = active;
      if (active) guide.hidden = true;
      else draw();
    },
    underside(on) {
      inspectingBase = on;
      canvas.parentNode.classList.toggle('preview-base', on);
      draw();
    },
    view(name) {
      preset = name;
      [az, el] = views[name];
      zoom = 1;
      draw();
    },
    orbit(dx, dy) {
      az += viewOffset();
      preset = null;
      az += dx * (goofy ? -0.33 : 0.33);
      el = clamp(el + dy * 0.32, -62, 90);
      draw();
    },
    magnify(f) {
      zoom = clamp(zoom * f, 0.64, 2.35);
      draw();
    },
    dispose() {
      observer.disconnect();
      canvas.parentNode.querySelector('.skeleton')?.remove();
      const resources = new Set([blur, env]);
      scene.traverse((o) => {
        if (!o.isMesh) return;
        resources.add(o.geometry);
        resources.add(o.material);
        if (o.material.map) resources.add(o.material.map);
      });
      resources.forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}
