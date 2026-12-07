import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { escape, guideFor } from '../src/guide.mjs';
import test from 'node:test';
import { overview, pages } from '../src/pages.mjs';
import { previewFor, titleFor } from '../src/sharing.mjs';

test('Every lesson points to its own video and matching fallback on direct links and social cards', () => {
  const files = new Set();
  for (const page of pages) {
    const tags = previewFor(page);
    assert.equal(tags['og:url'], 'https://www.samdunn.org/footwork/' + page.media);
    assert.equal(tags['og:title'], 'Footwork · ' + page.name);
    assert.equal(tags['twitter:title'], tags['og:title']);
    assert.equal(tags['twitter:image'], tags['og:image']);
    assert.ok(tags['og:image:alt']);
    assert.equal(tags['twitter:image:alt'], tags['og:image:alt']);
    for (const [tag, ext, mime] of [['og:video', 'mp4', 'video/mp4'], ['og:image', 'jpg', 'image/jpeg']]) {
      const file = page.media + '.' + ext;
      assert.equal(tags[tag], 'https://www.samdunn.org/footwork/share/' + file);
      assert.equal(tags[tag + ':secure_url'], tags[tag]);
      assert.equal(tags[tag + ':type'], mime);
      const data = readFileSync(new URL('../public/share/' + file, import.meta.url));
      if (ext === 'mp4') assert.equal(data.toString('ascii', 4, 8), 'ftyp', file);
      else assert.equal(data.readUInt16BE(), 0xffd8, file);
      const hash = createHash('sha256').update(data).digest('hex');
      assert.ok(!files.has(hash), file + ' duplicates another lesson’s media');
      files.add(hash);
    }
  }
});

test('Each public route has a unique search result and links to the entire lesson list', () => {
  const routes = [overview, ...pages];
  const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(template, /noindex|nofollow/i);
  for (const field of [titleFor, (p) => p.description, (p) => previewFor(p)['og:url']]) {
    assert.equal(new Set(routes.map(field)).size, routes.length);
  }
  for (const page of routes) {
    const html = guideFor(page);
    assert.ok(html.includes(`<h1>${escape(page.heading)}</h1>`));
    for (const lesson of pages) assert.ok(html.includes(`href="${lesson.path}"`));
    if (page === overview) continue;
    assert.ok(html.includes('href="/footwork"'));
    for (const [, label, cue] of page.trick.stages) {
      assert.ok(html.includes(`<strong>${escape(label)}</strong> ${escape(cue)}`));
    }
  }
});

test('Every lesson linked in the guide has a direct HTML route on the host', () => {
  const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const rule = rewrites.find(({ destination }) => destination === '/:lesson.html');
  const route = new RegExp('^' + rule.source.replace(':lesson', '') + '$');
  for (const page of pages) assert.match(page.path, route);
});
