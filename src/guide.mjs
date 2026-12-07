import { groups, overview, pages } from './pages.mjs';

export const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// Use the viewer's own cues so the written lesson follows every timing edit.
export function guideFor(page, interactive = false) {
  const intro = page === overview
    ? `<p>Start with a push and a foot brake if you’re new to riding. For your first <a href="${pages[0].path}">ollie</a>, watch from the side to see when the tail hits the ground. Switch to Top to see where each shoe starts.</p>`
    : `<ol>${page.trick.stages.map(([, label, cue], index) =>
        `<li>${interactive
          ? `<button type="button" data-stage="${index}">${escape(label)}</button>`
          : `<strong>${escape(label)}</strong>`} ${escape(cue)}</li>`
      ).join('')}</ol>`;
  const links = groups.map(({ name, lessons }) =>
    `<div><h2>${escape(name)}</h2>${lessons.map(({ path, name }) =>
      `<a href="${path}"${page.path === path ? ' aria-current="page"' : ''}>${escape(name)}</a>`
    ).join('')}</div>`
  ).join('');
  return `<div class="lesson">
    ${page === overview ? '' : '<a href="/footwork">All skateboard tricks</a>'}
    <h1>${escape(page.heading)}</h1>
    <p>${escape(page.description)}</p>
    ${intro}
    <a class="watch" href="#viewer">Back to the 3D viewer ↑</a>
  </div>
  <nav aria-label="Skateboard lessons">${links}</nav>`;
}
