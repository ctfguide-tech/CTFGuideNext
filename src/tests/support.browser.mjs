// Run against a local Next server. Account and support requests stay in the browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.SUPPORT_BASE_URL || process.env.SETTINGS_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

async function open(t, width, route = '/report') {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport({ width, height: 850 });
  if (route !== '/forgot-password') {
    await browser.setCookie({ name: 'idToken', value: 'test-support', url: base.origin, httpOnly: true });
  }
  const state = { posts: [], history: 0, failed: false };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', async req => {
    const { origin, pathname } = new URL(req.url());
    const method = req.method();
    const json = (body, status = 200) => req.respond({
      status, headers, contentType: 'application/json', body: JSON.stringify(body),
    });
    if (method === 'OPTIONS') return req.respond({ status: 204, headers });
    if (pathname === '/api/auth/session') return json(route === '/forgot-password' ? {} : { token: 'test-support' });
    if (method === 'GET' && origin === base.origin &&
        (req.isNavigationRequest() || pathname.startsWith('/_next/') || pathname.includes('.'))) return req.continue();
    if (pathname.endsWith('/account')) return json({ username: 'learner', role: 'USER', points: 42 });
    if (pathname.endsWith('/learning/access')) return json({ isPremium: false, trialEligible: false });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (req.headers().authorization !== 'Bearer test-support') return json({}, 401);
    if (method === 'GET' && pathname.endsWith('/reports/mine')) {
      state.history++;
      return json([{ id: 74, type: 'ACCOUNT', subject: 'Profile access', status: state.history === 1 ? 'IN_REVIEW' : 'RESOLVED', createdAt: '2026-10-23T16:00:00Z' }]);
    }
    if (method === 'POST' && pathname.endsWith('/report')) {
      state.posts.push(JSON.parse(await req.fetchPostData()));
      if (state.failed) return json({}, 503);
      return json({ success: 'Request received', id: 74 + state.posts.length, status: 'PENDING' }, 201);
    }
    return req.abort();
  });
  await page.goto(new URL(route, base).href);
  return { page, state };
}

async function fits(page) {
  assert.ok(await page.$eval('main', main =>
    main.scrollWidth <= main.clientWidth && document.documentElement.scrollWidth <= innerWidth
  ), 'Support page overflows the viewport');
}

const waitFor = (page, text) => page.waitForFunction(
  value => document.querySelector('main').innerText.includes(value), {}, text,
);
const send = 'main button[type=submit]';

for (const width of [360, 1366]) {
  test(`support drafts, validation, submission and receipts at ${width}px`, async t => {
    const { page, state } = await open(t, width);
    const choose = async (id, label) => {
      if (width < 800) await page.select('#report-type', id);
      else await page.locator('main button::-p-text(' + label + ')').click();
      await page.waitForSelector('form[aria-label="' + label + '"]');
    };
    const subject = 'input[name=subject]';
    const details = 'textarea[name=message]';
    await waitFor(page, 'In review');
    await fits(page);
    assert.equal(state.history, 1);
    await page.type(subject, 'Help with a lab');
    await choose('ACCOUNT', 'Account support');
    assert.equal(await page.$eval(subject, el => el.value), '');
    await page.type(subject, 'Sign-in help');
    await page.type(details, 'My old email address is unavailable.');
    await choose('GENERAL', 'General support');
    assert.equal(await page.$eval(subject, el => el.value), 'Help with a lab');
    await choose('ACCOUNT', 'Account support');
    assert.equal(await page.$eval('main a[href="/settings/security"]', a => a.textContent.trim()), 'Security settings');
    await page.click(send);
    await waitFor(page, 'Request #75 received');
    assert.deepEqual(state.posts, [{ type: 'ACCOUNT', subject: 'Sign-in help', message: 'My old email address is unavailable.' }]);
    await fits(page);
    await choose('BILLING', 'Billing support');
    await page.type(subject, 'My Pro invoice');
    await page.type(details, 'Card 4242 4242 4242 4242');
    await page.click(send);
    await waitFor(page, 'Remove passwords');
    assert.equal(state.posts.length, 1);
    await page.$eval(details, el => el.select());
    await page.type(details, 'Can I get an invoice?');
    state.failed = true;
    await page.click(send);
    await waitFor(page, 'couldn’t confirm');
    assert.equal(await page.$eval(details, el => el.value), 'Can I get an invoice?');
    state.failed = false;
    await page.click(send);
    await waitFor(page, 'Request #77 received');
    assert.deepEqual(state.posts.at(-1), { type: 'BILLING', subject: 'My Pro invoice', message: 'Can I get an invoice?' });
    await page.locator('main button::-p-text(Send another request)').click();
    await page.waitForSelector(subject);
    assert.equal(await page.$eval(subject, el => el.value), '');
    await waitFor(page, 'My Pro invoice');
    await waitFor(page, 'Sign-in help');
    await page.click('button[aria-label="Refresh recent requests"]');
    await waitFor(page, 'Resolved');
    assert.equal(state.history, 2);
    await fits(page);
  });
}

test('billing deep link and existing report categories send only their own fields', async t => {
  const { page, state } = await open(t, 360, '/report?type=billing');
  await page.waitForSelector('form[aria-label="Billing support"]');
  assert.ok(await page.$('main a[href="/settings/billing"]'));
  const cases = [
    ['BUG', { url: '/practice?token=excluded#private', severity: 'HIGH' }],
    ['FEATURE', { featureType: 'INTEGRATION' }],
    ['USER', { userId: 'player' }],
    ['CHALLENGE', { challengeId: '00000000-0000-4000-8000-000000000001' }],
    ['GENERAL', { subject: 'How do I join?' }],
  ];
  for (const [type, fields] of cases) {
    await page.select('#report-type', type);
    const first = Object.keys(fields)[0];
    await page.waitForFunction(name => Boolean(document.querySelector('main form [name="' + name + '"]')), {}, first);
    for (const [name, value] of Object.entries(fields)) {
      const selector = 'main form [name="' + name + '"]';
      if (name === 'featureType' || name === 'severity') await page.select(selector, value);
      else await page.type(selector, value);
    }
    const message = 'More information for ' + type;
    await page.type('main textarea', message);
    await page.click(send);
    await page.waitForSelector('main section[role=status]');
    assert.deepEqual(state.posts.at(-1), { type, message, ...fields, ...(type === 'BUG' && { url: '/practice' }) });
    await fits(page);
  }
});

test('a locked-out user can reach account support from password recovery', async t => {
  const { page, state } = await open(t, 360, '/forgot-password');
  assert.ok(await page.$('a[href^="mailto:support@ctfguide.com"]'));
  assert.equal(state.history, 0);
  assert.equal(state.posts.length, 0);
});
