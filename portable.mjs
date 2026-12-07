import { withNotices } from './notices.mjs';
// Bundle the exact production build for opening offline without a server.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (path) => readFileSync('dist/' + path, 'utf8');
const html = read('index.html')
  .replace(
    'href="./skateboard.svg"',
    'href="data:image/svg+xml,' + encodeURIComponent(read('skateboard.svg')) + '"',
  )
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, src) => {
    const css = read(src).replace(/url\(["']?(?:\.\.\/|\/|\.\/)?fonts\/([^"')]+)["']?\)/g, (_, font) => {
      const mime = font.endsWith('ttf') ? 'ttf' : 'woff2';
      return (
        'url(data:font/' + mime + ';base64,' + readFileSync('dist/fonts/' + font).toString('base64') + ')'
      );
    });
    return '<style>' + css + '</style>';
  })
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, src) => '<script type="module">' + read(src).replaceAll('</script', '<\\/script') + '</script>',
  );
if (!html.includes('data:font/woff2') || html.includes('src="./assets/'))
  throw new Error('Portable build has external dependencies');
writeFileSync('dist/Footwork.html', withNotices(html));
