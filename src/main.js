import './style.css';
import { startPageViews } from './analytics.mjs';
import { setupMenu } from './settings';
import { createStudio } from './studio';
import { overview, pages, groups } from './pages.mjs';
import { guideFor } from './guide.mjs';
import { updatePreview } from './sharing.mjs';
import { clamp } from './shape.mjs';
const $ = (s) => document.querySelector(s);
const canvas = $('canvas'),
  scrub = $('#scrub'),
  play = $('#play'),
  loop = $('#loop'),
  dialog = $('dialog');
const views = [...document.querySelectorAll('.views button')],
  speeds = [...document.querySelectorAll('[data-speed]')];
let trick = pages[0].trick,
  duration = trick.duration,
  stops;
let time = 0,
  speed = 0.5,
  playing = false,
  repeat = loop.getAttribute('aria-pressed') === 'true',
  previous = 0,
  frame = 0,
  stage = -1,
  studio;
const choices = [];
for (const { name, lessons } of groups) {
  const heading = document.createElement('h2');
  heading.textContent = name;
  const options = document.createElement('optgroup');
  options.label = name;
  $('#tricks').append(heading);
  $('#trick-select').append(options);
  lessons.forEach((item, i) => {
    const index = choices.length;
    const button = document.createElement('button');
    button.className = 'trick';
    const number = document.createElement('i');
    number.textContent = String(i + 1).padStart(2, '0');
    button.append(number, item.name);
    button.onclick = () => choose(index);
    $('#tricks').append(button);
    options.append(new Option(item.name, index));
    choices.push(button);
  });
}
$('#trick-select').onchange = (e) => choose(+e.target.value);
function pageIndex() {
  return Math.max(
    0,
    pages.findIndex((p) => p.path === location.pathname.replace(/\/$/, '')),
  );
}
const guide = $('#lesson-guide');
const hosted = location.pathname.startsWith('/footwork');
const recordPage = import.meta.env.PROD ? startPageViews(location, navigator) : null;
function showViewer() {
  $('#viewer').scrollIntoView();
  canvas.focus({ preventScroll: true });
}
guide.onclick = (e) => {
  const step = e.target.closest('[data-stage]');
  if (step) seek(trick.stages[Number(step.dataset.stage)][0]);
  if (step || e.target.closest('.watch')) {
    e.preventDefault();
    showViewer();
  }
};
function choose(index, navigate = true) {
  if (navigate && hosted && location.pathname !== pages[index].path)
    history.pushState(null, '', pages[index].path + location.search + location.hash);
  const resume = playing;
  pause();
  trick = pages[index].trick;
  duration = trick.duration;
  scrub.max = duration;
  const choice = choices[index];
  if (choice.previousElementSibling.tagName === 'H2')
    choice.previousElementSibling.scrollIntoView({ block: 'nearest' });
  choice.scrollIntoView({ block: 'nearest' });
  select(choices, choices[index]);
  $('#trick-select').value = index;
  const page = hosted && /^\/footwork\/?$/.test(location.pathname) ? overview : pages[index];
  updatePreview(page);
  recordPage?.();
  if (hosted) guide.innerHTML = guideFor(page, true);
  scrub.setAttribute('aria-label', trick.name + ' timeline');
  canvas.setAttribute(
    'aria-label',
    '3D ' +
      trick.name +
      '. Drag to orbit or scroll to scrub. Space plays. Arrow keys step through time.',
  );
  document
    .querySelectorAll('#guides span')
    .forEach((span, i) => (span.firstChild.textContent = trick.guides[i]));
  stops = trick.stages.map(([t, name]) => {
    const button = document.createElement('button');
    button.className = 'stop';
    button.style.left = (t / duration) * 100 + '%';
    button.textContent = name;
    button.onclick = () => seek(t);
    return button;
  });
  $('#stops').replaceChildren(...stops);
  $('.timeline').classList.toggle('turn', !!trick.turn);
  const separation = trick.stages[2][0] - trick.stages[1][0];
  $('.timeline').style.setProperty('--spacing', (separation * 50) / duration + 'cqi');
  stage = -1;
  studio?.setTrick(trick);
  paint(0);
  if (resume) toggle();
}
function paint(t) {
  time = clamp(t, 0, duration);
  studio?.seek(time);
  scrub.value = Math.round(time);
  $('.progress').style.clipPath = 'inset(0 ' + (100 - (time / duration) * 100) + '% 0 0)';
  const next = trick.starts.findLastIndex((start) => time >= start);
  if (stage !== next) {
    stage = next;
    stops.forEach((s, i) => s.setAttribute('aria-current', i === stage ? 'step' : 'false'));
    $('#phase').textContent = trick.stages[stage][1];
    stageControls();
    $('#instruction').textContent = trick.stages[stage][2];
  }
  scrub.setAttribute(
    'aria-valuetext',
    trick.stages[stage][1] + ', ' + Math.round(time) + ' milliseconds',
  );
}
function stageControls() {
  $('#previous-stage').disabled = !playing && stage === 0;
  $('#next-stage').disabled = !playing && stage === trick.stages.length - 1;
}
function pause() {
  if (playing) studio?.playing(false);
  playing = false;
  stageControls();
  cancelAnimationFrame(frame);
  play.classList.remove('playing');
  play.setAttribute('aria-label', 'Play');
}
function seek(t) {
  pause();
  paint(t);
}
// Snap relative to the visible cue, even between exact stop times.
function stepStage(direction) {
  const stop = trick.stages[stage + direction];
  if (stop || playing) seek((stop ?? trick.stages[stage])[0]);
}
for (const [id, direction] of [
  ['#previous-stage', -1],
  ['#next-stage', 1],
]) {
  const button = $(id);
  // A touch can span several animation frames. Freeze on first contact
  // so a cue change cannot move the target before the tap completes.
  button.onpointerdown = () => {
    if (playing) pause();
  };
  button.onclick = () => stepStage(direction);
}
function tick(now) {
  if (!playing) return;
  const next = time + Math.max(0, now - previous) * speed;
  previous = now;
  if (next >= duration && !repeat) return seek(duration);
  if (next >= duration) {
    paint(duration);
    previous = now + 260;
    frame = requestAnimationFrame(waitForLoop);
    return;
  } else paint(next);
  frame = requestAnimationFrame(tick);
}
function waitForLoop(now) {
  if (!playing) return;
  if (!repeat) return pause();
  if (now < previous) {
    frame = requestAnimationFrame(waitForLoop);
    return;
  }
  paint(0);
  previous = now;
  frame = requestAnimationFrame(tick);
}
function toggle() {
  if (playing) return pause();
  if (time >= duration) paint(0);
  playing = true;
  stageControls();
  studio?.playing(true);
  previous = performance.now();
  play.classList.add('playing');
  play.setAttribute('aria-label', 'Pause');
  frame = requestAnimationFrame(tick);
}
function select(list, current) {
  list.forEach((b) => b.setAttribute('aria-pressed', String(b === current)));
}
play.onclick = toggle;
loop.onclick = () => {
  repeat = !repeat;
  loop.setAttribute('aria-pressed', String(repeat));
};
scrub.oninput = () => seek(+scrub.value);
scrub.onpointerdown = pause;
for (const b of views)
  b.onclick = () => {
    select(views, b);
    studio?.view(b.textContent);
  };
for (const b of speeds) {
  b.insertAdjacentHTML(
    'beforeend',
    '<svg viewBox="0 0 61 40" preserveAspectRatio="none" fill="none"><path d="M49 6C30-1 2 8 3 23S46 42 56 23C64 7 36 1 16 9" stroke="#526de2" stroke-width="2.2" stroke-linecap="round"/></svg>',
  );
  b.onclick = () => {
    speed = +b.dataset.speed;
    select(speeds, b);
  };
}

$('#help').onclick = () => {
  pause();
  dialog.showModal();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
let keyboardFocus = false;
document.addEventListener('pointerdown', () => {
  keyboardFocus = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') keyboardFocus = true;
  if (
    e.target.closest('#settings, #lesson-guide') ||
    e.isComposing ||
    dialog.open ||
    e.target.tagName === 'SELECT' ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  const view = views.find((button) => button.getAttribute('aria-keyshortcuts') === e.key);
  if (view && !e.shiftKey && !$('#settings').matches(':popover-open')) {
    e.preventDefault();
    if (!e.repeat) view.click();
    return;
  }
  if (e.target.closest('#settings-toggle')) return;
  if (e.code === 'Space') {
    if (e.target.tagName === 'BUTTON' && e.target !== play && keyboardFocus) return;
    if (!e.repeat) toggle();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const direction = e.key === 'ArrowRight' ? 1 : -1;
    if (e.shiftKey) stepStage(direction);
    else seek(time + (direction * 1000) / 60);
  } else if (e.key === 'Home') seek(0);
  else if (e.key === 'End') seek(duration);
  else if (e.key === '+' || e.key === '=') studio?.magnify(1.1);
  else if (e.key === '-') studio?.magnify(1 / 1.1);
  else return;
  e.preventDefault();
});
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (e.ctrlKey) studio?.magnify(Math.exp(-e.deltaY * 0.01));
    else
      seek(
        time +
          (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) *
            (e.deltaMode ? 14 : 1) *
            0.68,
      );
  },
  { passive: false },
);
const pointers = new Map();
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
};
canvas.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  const [x, y] = pointers.get(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) {
    const [a, b] = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1];
    studio?.magnify(Math.hypot(e.clientX - a, e.clientY - b) / Math.max(1, Math.hypot(x - a, y - b)));
  } else if (pointers.size === 1) {
    select(views, null);
    studio?.orbit(e.clientX - x, e.clientY - y);
  }
};
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
try {
  studio = createStudio(canvas, $('#guides'), trick);
  setupMenu(studio, pause);
  choose(pageIndex(), false);
  if (hosted) {
    const instruction = $('#instruction');
    instruction.href = '#lesson-guide';
    instruction.title = 'Read the full guide';
    instruction.onclick = (event) => {
      event.preventDefault();
      pause();
      guide.scrollIntoView();
      guide.focus({ preventScroll: true });
    };
  }
  window.addEventListener('popstate', () => choose(pageIndex(), false));
  $('#status').hidden = true;
} catch (error) {
  console.error(error);
  $('#status').textContent = 'The 3D view needs WebGL 2. Enable hardware acceleration and reload.';
  if (hosted) {
    const link = document.createElement('a');
    link.href = '#lesson-guide';
    link.textContent = 'Read the guide';
    $('#status').append(' ', link);
    // Without a renderer, use the static pages instead of the in-app picker.
    choices.forEach((button, i) => (button.onclick = () => location.assign(pages[i].path)));
    $('#trick-select').onchange = (e) => location.assign(pages[e.target.value].path);
  }
}
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    pause();
    studio?.dispose();
  });
