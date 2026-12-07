import { inject, pageview } from '@vercel/analytics';
import { overview, pages } from './pages.mjs';
import { origin } from './sharing.mjs';

const paths = new Set([overview, ...pages].map((page) => page.path));
const optedOut = (browser) => browser.doNotTrack === '1' || browser.globalPrivacyControl === true;

// The public site proxies Footwork. Use its same-origin analytics endpoint,
// leaving local files, previews and independent copies alone.
export function startPageViews(location, browser) {
  if (location.origin !== origin || optedOut(browser)) return;
  let previous;
  function record() {
    const path = location.pathname.replace(/\/$/, '');
    if (path === previous || !paths.has(path) || optedOut(browser)) return;
    previous = path;
    pageview({ path, route: path });
  }

  // Queue the initial view and early switches even while the SDK script loads.
  inject({
    disableAutoTrack: true,
    beforeSend(event) {
      if (event.type !== 'pageview' || optedOut(browser)) return null;
      return { ...event, url: event.url.split(/[?#]/)[0] };
    },
  });
  record();
  return record;
}
