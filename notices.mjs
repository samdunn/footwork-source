// Keep the credits with both the hosted viewer and the single-file build.
import { readFileSync } from 'node:fs';

const licenses = [
  ['Footwork', 'LICENSE'],
  ['Octicons', 'docs/octicons-LICENSE.txt'],
  ['Vercel Analytics', 'node_modules/@vercel/analytics/LICENSE'],
  ['Three.js', 'node_modules/three/LICENSE'],
  ['Sunny Marker', 'public/fonts/OFL.txt'],
  ['TikTok Sans', 'public/fonts/TikTokSans-OFL.txt'],
];

export function withNotices(html) {
  const text = licenses.map(([name, path]) => name + '\n' + readFileSync(path, 'utf8').trim()).join('\n\n');
  return html.replace('</body>', () => `<script type="text/plain" id="licenses">
${text}
</script>
</body>`);
}
