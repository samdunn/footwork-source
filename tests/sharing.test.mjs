import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pages } from '../src/pages.mjs';
import { previewFor } from '../src/sharing.mjs';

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
