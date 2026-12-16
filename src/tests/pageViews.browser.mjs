// With Next running, use TRAFFIC_BASE_URL=http://localhost:3000 node src/tests/pageViews.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.TRAFFIC_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

test('signed-in views count actual navigation without recording URLs or identities', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await browser.setCookie({ name: 'idToken', value: 'test-only', url: base.origin, httpOnly: true });
  await page.setRequestInterception(true);
  const views = [];
  let signedIn = true;
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };
  page.on('request', async (req) => {
    const { origin, pathname } = new URL(req.url());
    const json = (body) => req.respond({
      status: 200, contentType: 'application/json', headers, body: JSON.stringify(body),
    });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (pathname === '/api/auth/session') return json(signedIn ? { token: 'test-only' } : {});
    if (pathname.endsWith('/activity/page-view')) {
      const { authorization, referer = '' } = req.headers();
      views.push({ authorization, referer, data: JSON.parse(await req.fetchPostData()) });
      // A collection failure must not redirect or interrupt real requests.
      return req.respond({ status: views.length === 1 ? 401 : 204, headers });
    }
    if (pathname.endsWith('/account')) return json({ username: 'learner', role: 'USER' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (origin === base.origin && req.method() === 'GET') return req.continue();
    return req.abort();
  });

  const visit = (path) => page.evaluate((url) => window.next.router.push(url), path);
  const recorded = () => page.waitForResponse((res) =>
    res.request().method() === 'POST' && res.url().endsWith('/activity/page-view'));

  await Promise.all([recorded(), page.goto(new URL('/settings?private=test', base).href)]);
  await page.waitForSelector('#first-name');
  await visit('/settings?private=other');
  await visit('/settings?private=other#anchor');
  await visit('/settings/security');
  await Promise.all([recorded(), visit('/learn/secret-lesson-one')]);
  await Promise.all([recorded(), visit('/learn/secret-lesson-two')]);
  await page.evaluate(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
  await visit('/settings');
  await page.waitForSelector('#first-name');
  signedIn = false;
  await page.goto(new URL('/learn/anonymous-lesson', base).href, { waitUntil: 'networkidle2' });

  assert.deepEqual(views, ['settings', 'learn', 'learn'].map((page) => ({
    authorization: 'Bearer test-only', referer: '', data: { page },
  })));
});
