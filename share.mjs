import { accessSync, readFileSync, writeFileSync } from 'node:fs';
import { withNotices } from './notices.mjs';
import { overview, pages } from './src/pages.mjs';
import { origin, previewFor, titleFor } from './src/sharing.mjs';
import { escape, guideFor } from './src/guide.mjs';

const template = withNotices(readFileSync('dist/index.html', 'utf8'));
const routes = [overview, ...pages];
for (const page of routes) {
  // Fail the build if either half of a lesson's card was left out.
  for (const ext of ['jpg', 'mp4']) accessSync(`dist/share/${page.media}.${ext}`);
  const tags = previewFor(page);
  const head = [
    `<title>${escape(titleFor(page))}</title>`,
    `<link rel="canonical" href="${escape(tags['og:url'])}" />`,
    ...Object.entries(tags).map(([key, value]) => {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      return `<meta ${attr}="${key}" content="${escape(value)}" />`;
    }),
  ];
  const html = template
    .replace(/<title>.*?<\/title>/, () => head.join('\n    '))
    .replace(/<article id="lesson-guide"[^>]*>/, (opening) => opening + guideFor(page));
  if (!html.includes('<h1>')) throw new Error('Missing lesson guide for ' + page.path);
  writeFileSync('dist/' + (page === overview ? 'index' : page.media) + '.html', html);
}

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({ path }) => `  <url><loc>${escape(origin + path)}</loc></url>`).join('\n')}
</urlset>
`);
