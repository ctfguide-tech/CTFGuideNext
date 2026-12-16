// With Next.js running, use MODERATION_BASE_URL=http://localhost:3000 node --test src/tests/moderation.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.MODERATION_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const generatedAt = '2026-12-13T23:45:00.000Z';
const nav = 'nav[aria-label="Moderation"]';
const pending = { id: 'example', title: 'Hidden message', creator: 'learner', createdAt: generatedAt };
const report = {
  id: 'example-report', type: 'BUG', createdAt: generatedAt, desc: 'Missing diagram',
  metadata: JSON.stringify({ severity: 'high', url: 'https://example.invalid/diagram' }),
};

function overview(range, empty) {
  const days = { '24h': 1, '7d': 7, '30d': 30 }[range];
  const start = Date.parse('2026-12-14T00:00:00Z') - days * 86400000;
  const hourly = Array.from({ length: days * 24 }, (_, hour) => {
    const n = !empty && hour % 24 === 0 ? 1 : 0;
    return {
      at: new Date(start + hour * 3600000).toISOString(),
      logins: n * 2, signups: n, solves: n * 3, views: n * 5,
    };
  });
  const series = range === '24h' ? hourly : hourly.filter((_, i) => i % 24 === 0);
  const count = (daily) => ({ current: empty ? 0 : days * daily, previous: days });
  const recent = (username) => empty ? [] : [{ id: username, username, profileImage: null, at: generatedAt }];
  return {
    range, generatedAt, start: hourly[0].at, hourly, series,
    totals: { users: 1234, challenges: 246, verifiedChallenges: 200 },
    metrics: {
      logins: count(2), uniqueUsers: count(1), signups: count(1), solves: count(3), views: count(5),
    },
    pages: empty ? [] : [{
      page: 'practice', views: days * 5,
      counts: series.map((row) => row.views), hourly: hourly.map((row) => row.views),
    }],
    trackingSince: empty ? null : '2026-09-01T00:00:00.000Z',
    recentLogins: recent('returningUser'), recentSignups: recent('newUser'),
  };
}

async function openModeration(t, viewport, role = 'ADMIN') {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await browser.setCookie({ name: 'idToken', value: 'test-only', url: base.origin, httpOnly: true });
  const state = { reads: [], writes: [], fail: false, emptyOverview: false, emptyQueues: false };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const { origin, pathname, searchParams } = new URL(req.url());
    const json = (data, status = 200) => req.respond({
      status, headers, contentType: 'application/json', body: JSON.stringify(data),
    });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (req.method() !== 'GET') {
      state.writes.push(pathname);
      return req.abort();
    }
    if (pathname === '/api/auth/session') return json({ token: 'test-only' });
    if (pathname.endsWith('/account')) return json({ username: 'reviewer', role });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (/\/(admin\/overview|reports|pending|challenges\/example)$/.test(pathname)) {
      state.reads.push(pathname);
      if (req.headers().authorization !== 'Bearer test-only') return json({}, 401);
      if (pathname.endsWith('/reports')) return json(state.emptyQueues ? [] : [report]);
      if (pathname.endsWith('/pending')) return json(state.emptyQueues ? [] : [pending]);
      if (pathname.endsWith('/challenges/example')) return json({ body: { ...pending, basePoints: 200 } });
      if (state.fail) return json({ error: 'Unavailable' }, 503);
      return json(overview(searchParams.get('range'), state.emptyOverview));
    }
    // Keep all data requests in this browser, including writes and analytics.
    if (origin === base.origin) return req.continue();
    return req.abort();
  });
  const response = await page.goto(new URL('/moderation', base).href);
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return { page, state };
}

async function checkLayout(page, route) {
  assert.equal(await page.$eval(nav + ' a[aria-current="page"]', (link) => link.getAttribute('href')), route);
  assert.ok(await page.$eval('main', (main) =>
    main.scrollWidth <= main.clientWidth && document.documentElement.scrollWidth <= innerWidth
  ), route + ' overflows the viewport');
}

test('non-admin accounts never request moderation data', async (t) => {
  const { page, state } = await openModeration(t, { width: 1280, height: 800 }, 'USER');
  await page.waitForSelector('main h1::-p-text(Admin access required)');
  assert.equal(await page.$(nav), null);
  assert.deepEqual(state.reads, []);
});

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`moderation overview, queue and actions at ${viewport.width}px`, async (t) => {
    const { page, state } = await openModeration(t, viewport);
    const text = (selector) => page.$eval(selector, (el) => el.innerText.trim());
    const click = (label) => page.click(`main button::-p-text(${label})`);
    const metric = (label) => `button[aria-label="${label}"]`;
    const tab = (route) => page.click(`${nav} a[href="${route}"]`);
    const waitForText = (selector, value) => page.waitForFunction((selector, value) =>
      document.querySelector(selector)?.innerText.includes(value), {}, selector, value);
    const closeDialog = async () => {
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    };

    await page.waitForSelector('#activity-chart svg.recharts-surface', { visible: true });
    await checkLayout(page, '/moderation');
    assert.match(await text('main header'), /1,234 users/);
    assert.equal(await text('[aria-label="Reporting period"] [aria-pressed="true"]'), '7 days');
    for (const [label, current] of [['Logins', '14'], ['Sign-ups', '7'], ['Challenge solves', '21'], ['Page views', '35']]) {
      assert.equal(await text(metric(label) + ' strong'), current);
    }
    assert.match(await text('#activity-chart'), /7 unique users/);
    await page.click(metric('Challenge solves'));
    assert.equal(await text('#activity-heading'), 'Challenge solves');
    assert.ok(await page.$(metric('Challenge solves') + '[aria-pressed="true"]'));
    assert.equal(await text('ol[aria-label="Recent logins"] a'), 'returningUser');
    await click('View sign-ups');
    assert.equal(await text('ol[aria-label="Recent sign-ups"] a'), 'newUser');

    await page.focus('[data-cell="0-0"]');
    await page.keyboard.press('ArrowRight');
    assert.ok(await page.$('[data-cell="0-1"]:focus'));
    assert.match(await text('main [aria-live="polite"]'), /Practice · Dec 8 UTC · 5 views/);
    await page.click('button[title="Explore Practice by hour"]');
    const source = 'select[aria-label="Activity to display"]';
    assert.equal(await page.$eval(source, (el) => el.value), 'practice');
    assert.ok(await page.$('[data-cell="0-0"][aria-label*="5 views"]'));
    await page.select(source, 'solves');
    assert.ok(await page.$('[data-cell="0-0"][aria-label*="3 challenge solves"]'));
    await checkLayout(page, '/moderation');

    await click('24 hours');
    await waitForText('#activity-chart', 'The current hour');
    assert.equal(await text(metric('Logins') + ' strong'), '2');
    await click('30 days');
    await waitForText('#activity-chart', 'Today is still in progress');
    assert.equal(await text(metric('Logins') + ' strong'), '60');
    assert.equal((await page.$$('table tbody [data-cell]')).length, 30);
    state.fail = true;
    await page.click('main [aria-label="Refresh"]');
    await waitForText('main [role="alert"]', 'last successful update');
    assert.equal(await text(metric('Logins') + ' strong'), '60');
    state.fail = false;
    state.emptyOverview = true;
    await click('Try again');
    await waitForText('main', 'No page views in this period');
    assert.equal(await page.$('main [role="alert"]'), null);
    assert.equal(await text(metric('Page views') + ' strong'), '—');
    await click('See logins by hour');
    assert.ok(await page.$('table[aria-label="logins by weekday and hour"]'));

    await tab('/moderation?tab=queue');
    await page.waitForSelector('#select-challenge-example');
    await checkLayout(page, '/moderation?tab=queue');
    await page.click('#select-challenge-example');
    await page.type('input[aria-label^="Search by title"]', 'unmatched');
    await waitForText('main', '1 hidden by search');
    await click('Clear selection');
    await page.focus('input[aria-label^="Search by title"]');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#select-challenge-example');
    assert.equal(await page.$('#select-challenge-example:checked'), null);
    await click('Hidden message');
    await page.waitForSelector('#challenge-base-points');
    assert.equal(await page.$eval('#challenge-base-points', (el) => el.value), '200');
    await closeDialog();
    const severity = 'select[aria-label="Filter reports by severity"]';
    await page.select(severity, 'LOW');
    await waitForText('main', 'No matching items');
    await page.select(severity, 'HIGH');
    await click('Missing diagram');
    await waitForText('[role="dialog"]', 'https://example.invalid/diagram');
    await closeDialog();
    state.emptyQueues = true;
    await page.click('main [aria-label="Refresh"]');
    await waitForText('main', 'No challenges awaiting approval');
    assert.match(await text('main'), /No submitted reports/);

    await tab('/moderation?tab=tools');
    await page.waitForSelector('#usernameInput');
    await checkLayout(page, '/moderation?tab=tools');
    await page.type('#usernameInput', 'example');
    await click('Warn user');
    await waitForText('[role="dialog"]', 'example');
    await closeDialog();
    assert.deepEqual(state.writes, [], 'browsing and cancelling must not mutate data');
  });
}
