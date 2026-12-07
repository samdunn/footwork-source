import { withNotices } from './notices.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from './src/pages.mjs';

const template = withNotices(readFileSync('dist/index.html', 'utf8'));
const origin = 'https://www.samdunn.org';
for (const page of pages) {
  const url = origin + page.path;
  const src = origin + '/footwork/share/' + page.media;
  const title = 'Footwork · ' + page.name;
  const html = template.replace(
    /<title>.*?<\/title>/,
    `<title>${title}</title>
    <link rel="canonical" href="${url}" />
    <meta name="description" content="${page.description}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Footwork" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:image" content="${src}.jpg" />
    <meta property="og:image:secure_url" content="${src}.jpg" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${page.alt}" />
    <meta property="og:video" content="${src}.mp4" />
    <meta property="og:video:secure_url" content="${src}.mp4" />
    <meta property="og:video:type" content="video/mp4" />
    <meta property="og:video:width" content="1200" />
    <meta property="og:video:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${page.description}" />
    <meta name="twitter:image" content="${src}.jpg" />
    <meta name="twitter:image:alt" content="${page.alt}" />`,
  );
  writeFileSync('dist/' + page.media + '.html', html);
  if (page === pages[0]) writeFileSync('dist/index.html', html);
}
