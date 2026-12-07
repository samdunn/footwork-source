import { accessSync, readFileSync, writeFileSync } from 'node:fs';
import { withNotices } from './notices.mjs';
import { pages } from './src/pages.mjs';
import { previewFor } from './src/sharing.mjs';

const template = withNotices(readFileSync('dist/index.html', 'utf8'));
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
for (const page of pages) {
  // Fail the build if either half of a lesson's card was left out.
  for (const ext of ['jpg', 'mp4']) accessSync(`dist/share/${page.media}.${ext}`);
  const tags = previewFor(page);
  const head = [
    `<title>${escape(tags['og:title'])}</title>`,
    `<link rel="canonical" href="${escape(tags['og:url'])}" />`,
    ...Object.entries(tags).map(([key, value]) => {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      return `<meta ${attr}="${key}" content="${escape(value)}" />`;
    }),
  ];
  const html = template.replace(/<title>.*?<\/title>/, () => head.join('\n    '));
  writeFileSync('dist/' + page.media + '.html', html);
  if (page === pages[0]) writeFileSync('dist/index.html', html);
}
