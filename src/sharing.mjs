// The static HTML and in-app lesson picker must describe the same share card.
export const origin = 'https://www.samdunn.org';

export function titleFor(page) {
  return page.heading + ' | Footwork';
}

export function previewFor(page) {
  const title = 'Footwork · ' + page.name;
  const base = origin + '/footwork/share/' + page.media;
  return {
    description: page.description,
    'og:type': 'website',
    'og:site_name': 'Footwork',
    'og:url': origin + page.path,
    'og:title': title,
    'og:description': page.description,
    'og:image': base + '.jpg',
    'og:image:secure_url': base + '.jpg',
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': page.alt,
    'og:video': base + '.mp4',
    'og:video:secure_url': base + '.mp4',
    'og:video:type': 'video/mp4',
    'og:video:width': '1200',
    'og:video:height': '630',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': page.description,
    'twitter:image': base + '.jpg',
    'twitter:image:alt': page.alt,
  };
}

export function updatePreview(page) {
  const tags = previewFor(page);
  document.title = titleFor(page);
  // Development and the standalone offline file have no share tags.
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  canonical.href = tags['og:url'];
  for (const meta of document.head.querySelectorAll('meta[property], meta[name]')) {
    const key = meta.getAttribute('property') || meta.name;
    if (Object.hasOwn(tags, key)) meta.content = tags[key];
  }
}
