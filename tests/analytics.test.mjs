import assert from 'node:assert/strict';
import test from 'node:test';
import { startPageViews } from '../src/analytics.mjs';
import { overview, pages } from '../src/pages.mjs';
import { origin } from '../src/sharing.mjs';

test('Local, preview and opted-out visits never load the analytics script', () => {
  for (const host of ['null', 'https://example.vercel.app', 'http://localhost:5173']) {
    assert.equal(startPageViews({ origin: host, pathname: overview.path }, {}), undefined);
  }
  const url = new URL(origin + overview.path);
  for (const browser of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    assert.equal(startPageViews(url, browser), undefined);
  }
});

test('The SDK queues one clean view per public URL change, including a return visit', (t) => {
  // Inspect the real SDK queue before the remote script takes over.
  const scripts = [];
  globalThis.window = {};
  globalThis.document = {
    head: { querySelector: () => null, appendChild: (script) => scripts.push(script) },
    createElement: () => ({ dataset: {} }),
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  const url = new URL(origin + overview.path + '?private=value#stage');
  const browser = {};
  const record = startPageViews(url, browser);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].dataset.disableAutoTrack, '1');
  const [command, filter] = window.vaq[0];
  assert.equal(command, 'beforeSend');
  const event = { type: 'pageview', url: url.href };
  assert.equal(filter(event).url, origin + overview.path);
  assert.equal(filter({ ...event, type: 'event' }), null);
  const visits = [overview, ...pages, pages[0]];
  for (const { path } of visits) {
    url.pathname = path;
    record();
    record();
  }
  url.pathname = '/footwork/unknown';
  record();
  browser.globalPrivacyControl = true;
  url.pathname = overview.path;
  record();
  assert.equal(filter(event), null);
  assert.deepEqual(window.vaq.slice(1), visits.map(({ path }) => ['pageview', { path, route: path }]));
});
