import { artwork, designs, wheels } from './finishes';
import './settings.css';

const key = 'footwork.setup.v1';
const defaults = { stance: 'Regular', design: 0, color: 0, skeleton: false, wireframe: false };
function saved() {
  const value = { ...defaults };
  try {
    const s = JSON.parse(localStorage.getItem(key));
    if (s?.stance === 'Goofy') value.stance = s.stance;
    if (Number.isInteger(s?.design) && designs[s.design]) value.design = s.design;
    if (Number.isInteger(s?.color) && wheels[s.color]) value.color = s.color;
  } catch {
    /* Private browsing and the offline file can deny storage. */
  }
  return value;
}
export function setupMenu(studio, pause) {
  const panel = document.querySelector('#settings');
  const trigger = document.querySelector('#settings-toggle');
  const state = saved();
  const get = (id) => panel.querySelector('#' + id);
  const stance = get('stance');
  const underside = get('underside');
  let preview = false;
  function showBase(on) {
    preview = on;
    if (on) pause();
    studio.underside(on);
    underside.textContent = on ? 'Show trick' : 'View underside';
    underside.setAttribute('aria-pressed', on);
  }
  underside.onclick = () => showBase(!preview);
  panel.addEventListener('beforetoggle', (e) => {
    if (e.newState === 'closed' && preview) showBase(false);
  });
  function swatch(group, name, prop, index) {
    const b = document.createElement('button');
    b.title = name;
    b.setAttribute('aria-label', name);
    b.onclick = () => {
      state[prop] = index;
      apply();
    };
    get(group).append(b);
    return b;
  }
  designs.forEach(({ name }, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const c = canvas.getContext('2d');
    artwork(c, 384, 96, index);
    c.fillStyle = '#16182d';
    for (const x of [86, 109, 275, 298])
      for (const y of [38, 58]) {
        c.beginPath();
        c.arc(x, y, 3, 0, 2 * Math.PI);
        c.fill();
      }
    const sw = swatch('decks', name, 'design', index);
    sw.style.setProperty('--graphic', 'url(' + canvas.toDataURL() + ')');
  });
  wheels.forEach(([name, color], i) =>
    swatch('wheels', name, 'color', i).style.setProperty('--tire', color),
  );
  function apply(persist = true) {
    stance.value = state.stance;
    for (const prop of ['wireframe', 'skeleton']) get(prop).checked = state[prop];
    get('deck-name').textContent = designs[state.design].name;
    get('wheel-name').textContent = wheels[state.color][0];
    for (const [id, prop] of [
      ['decks', 'design'],
      ['wheels', 'color'],
    ]) {
      [...get(id).children].forEach((b, i) => b.setAttribute('aria-pressed', i === state[prop]));
    }
    studio.settings(state);
    if (persist) {
      const { stance, design, color } = state;
      try {
        localStorage.setItem(key, JSON.stringify({ stance, design, color }));
      } catch {}
    }
  }
  stance.onchange = () => {
    state.stance = stance.value;
    apply();
  };
  for (const prop of ['wireframe', 'skeleton']) {
    get(prop).onchange = (e) => {
      state[prop] = e.target.checked;
      apply(false);
    };
  }
  get('reset-setup').onclick = () => {
    Object.assign(state, defaults);
    if (preview) showBase(false);
    apply();
  };
  const fit = () =>
    panel.style.setProperty('--anchor', trigger.getBoundingClientRect().bottom + 6 + 'px');
  panel.addEventListener('beforetoggle', fit);
  window.addEventListener('resize', fit);
  apply(false);
}
