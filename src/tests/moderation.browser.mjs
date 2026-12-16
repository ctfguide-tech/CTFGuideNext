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
  id: 14, type: 'BUG', status: 'PENDING', createdAt: generatedAt, desc: 'Missing diagram',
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

function infrastructure(mode) {
  const partial = mode === 'partial';
  const empty = mode === 'empty';
  const baseTime = Date.now() - (partial ? 180000 : 0);
  const time = minutes => new Date(baseTime + minutes * 60000).toISOString();
  const mib = 1024 ** 2;
  const workspaces = empty ? [] : [
    { id: 'display-1', title: 'Practice terminal', kind: 'terminal', connected: true,
      startedAt: time(-8), lastActivityAt: time(-1), expiresAt: time(52),
      cpuCores: partial ? null : 0.5, memoryBytes: 78 * mib, cpuLimitCores: 1, memoryLimitBytes: 1024 * mib },
    { id: 'display-2', title: 'Incident response desk', kind: 'desktop', connected: false,
      startedAt: time(-26), lastActivityAt: time(-4), expiresAt: time(94),
      cpuCores: 0.25, memoryBytes: 512 * mib, cpuLimitCores: 1, memoryLimitBytes: 1024 * mib },
  ];
  const sessions = { active: workspaces.length, totalConnected: empty ? 0 : 1, learners: empty ? 0 : 1,
    terminals: empty ? 0 : 1, desktops: empty ? 0 : 1, limit: 50, desktopLimit: 6 };
  const compute = { cpuCores: partial ? null : empty ? 0 : 0.75, cpuLimitCores: empty ? 0 : 2,
    memoryBytes: empty ? 0 : 590 * mib, memoryLimitBytes: empty ? 0 : 2048 * mib,
    sampled: workspaces.length - Number(partial), failed: Number(partial) };
  const history = empty ? [] : [-3, -2, -1].map((offset, index) => ({
    at: time(offset), active: index + 2, connected: index + 1, terminals: index + 1, desktops: 1,
    cpuCores: 0.25 * index, memoryBytes: (500 + index * 30) * mib,
  }));
  history.push({ at: time(0), active: sessions.active, connected: sessions.totalConnected,
    terminals: sessions.terminals, desktops: sessions.desktops, cpuCores: compute.cpuCores, memoryBytes: compute.memoryBytes });
  return {
    sampledAt: time(0), startedAt: time(-48),
    sessions, compute, workspaces, history,
  };
}

async function openModeration(t, viewport, role = 'ADMIN') {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await browser.setCookie({ name: 'idToken', value: 'test-only', url: base.origin, httpOnly: true });
  const state = { reads: [], writes: [], fail: false, emptyOverview: false, emptyQueues: false };
  const support = {
    id: 15, type: 'BILLING', status: 'PENDING', subject: 'Missing receipt', createdAt: generatedAt,
  };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, PATCH, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const { origin, pathname, searchParams } = new URL(req.url());
    const json = (data, status = 200) => req.respond({
      status, headers, contentType: 'application/json', body: JSON.stringify(data),
    });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (pathname.endsWith('/reports/15') && req.method() === 'PATCH') {
      if (req.headers().authorization !== 'Bearer test-only') return json({}, 401);
      const body = JSON.parse(await req.fetchPostData());
      state.writes.push({ pathname, body });
      if (state.conflict) {
        support.status = 'IN_REVIEW';
        return json({}, 409);
      }
      if (body.previousStatus !== support.status) return json({}, 409);
      support.status = body.status;
      return json({ success: true, status: support.status });
    }
    if (req.method() !== 'GET') {
      state.writes.push(pathname);
      return req.abort();
    }
    if (pathname === '/api/auth/session') return json({ token: 'test-only' });
    if (pathname.endsWith('/account')) return json({ username: 'reviewer', role });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (/\/(admin\/overview|reports(?:\/1[45])?|pending|challenges\/example|api\/v1\/sessions\/infrastructure)$/.test(pathname)) {
      state.reads.push(pathname);
      if (req.headers().authorization !== 'Bearer test-only') return json({}, 401);
      if (pathname.endsWith('/infrastructure')) {
        if (state.infra === 'denied') return json({}, 403);
        if (state.infra === 'error') return json({}, 503);
        return json(infrastructure(state.infra));
      }
      if (pathname.endsWith('/reports')) return json(state.emptyQueues ? [] : [report, support]);
      if (pathname.endsWith('/reports/14')) return json(report);
      if (pathname.endsWith('/reports/15')) return json({
        ...support, user: { username: 'requester', email: 'requester@example.invalid' },
        desc: 'I need a receipt for my records.',
      });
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
  test(`infrastructure snapshots, sorting and recovery at ${viewport.width}px`, async (t) => {
    const { page, state } = await openModeration(t, viewport);
    const route = '/moderation?tab=infrastructure';
    const text = selector => page.$eval(selector, el => el.innerText.trim());
    const waitFor = value => page.waitForFunction(value =>
      document.querySelector('main').innerText.includes(value), {}, value);
    const refresh = async mode => {
      state.infra = mode;
      await page.locator('main [aria-label="Refresh"]').click();
    };
    const first = 'table[aria-label="Running workspaces"] tbody tr:first-child';
    const samples = () => state.reads.filter(path => path.endsWith('/infrastructure')).length;
    await page.waitForSelector('#activity-chart');
    assert.equal(samples(), 0);
    await page.click(nav + ' a[href="' + route + '"]');
    await page.waitForSelector('#resource-chart svg.recharts-surface');
    await checkLayout(page, route);
    assert.equal(await text('#terminals-value'), '1');
    assert.equal(await text('#desktops-value'), '1');
    assert.equal(await text('#cpuCores-value'), '0.75 cores');
    assert.equal(await text('#memoryBytes-value'), '590 MiB');
    assert.match(await text('main'), /Compute sampled at \d{2}:\d{2}:\d{2} UTC/);
    assert.match(await text('[aria-labelledby="capacity-heading"]'), /Running desktops/);
    assert.match(await text('[aria-labelledby="workspaces-heading"]'), /all running workspaces on this gateway/);
    assert.match(await text(first), /Incident response desk/);
    await page.click('[aria-label="Gateway metric"] [aria-label="CPU usage"]');
    assert.equal(await text('#resource-heading'), 'CPU usage');
    await page.select('select[aria-label="Sort workspaces"]', 'cpuCores');
    assert.match(await text(first), /Practice terminal/);
    await page.click('[aria-label="Workspace type"] button::-p-text(Desktops)');
    assert.match(await text(first), /Disconnected/);
    assert.equal((await page.$$('table tbody tr')).length, 1);
    await refresh('partial');
    await waitFor('Complete readings for 1 of 2 workspaces');
    assert.equal(await text('#cpuCores-value'), '—');
    assert.equal(await text('#memoryBytes-value'), '590 MiB');
    assert.match(await text('main'), /Out of date/);
    await checkLayout(page, route);
    await refresh('error');
    await waitFor('Showing the last successful update');
    assert.ok(await page.$(first));
    await refresh('denied');
    await waitFor('Administrator access is required');
    assert.equal(await page.$(first), null);
    await refresh('empty');
    await waitFor('No workspaces running');
    assert.match(await text('main'), /Collecting history/);
    assert.equal(await text('#terminals-value'), '0');
    assert.equal(await text('#cpuCores-value'), '0 cores');
    assert.equal(await text('#memoryBytes-value'), '0 B');
    assert.equal(await page.$('main [role="alert"]'), null);
    assert.ok(samples() >= 5);
    assert.deepEqual(state.writes, []);
  });

  test(`support messages stay behind an admin detail request and status changes recover from conflicts at ${viewport.width}px`, async (t) => {
    const { page, state } = await openModeration(t, viewport);
    const queue = '/moderation?tab=queue';
    await page.locator(nav + ' a[href="' + queue + '"]').click();
    await page.waitForSelector('main button::-p-text(Missing receipt)');
    const categories = 'select[aria-label="Filter by category"]';
    await page.select(categories, 'BILLING');
    await checkLayout(page, queue);
    assert.equal(await page.$('main button::-p-text(Missing diagram)'), null);
    assert.equal(state.reads.some(path => path.endsWith('/reports/15')), false);
    assert.doesNotMatch(await page.$eval('main', main => main.innerText), /requester@example.invalid|for my records/);
    await page.locator('main button::-p-text(Missing receipt)').click();
    await page.waitForSelector('[role="dialog"] a[href^="mailto:requester@example.invalid"]');
    assert.match(await page.$eval('[role="dialog"]', el => el.innerText), /I need a receipt for my records/);
    assert.ok(await page.$eval('[role="dialog"]', el => el.scrollWidth <= innerWidth));
    assert.equal(await page.$eval('[role="dialog"] button[type="submit"]', el => el.disabled), true);
    state.conflict = true;
    await page.select('#request-status', 'RESOLVED');
    await page.locator('[role="dialog"] button[type="submit"]').click();
    await page.waitForSelector('[role="dialog"] [role="alert"]');
    assert.equal(await page.$('[role="dialog"] a[href^="mailto:"]'), null);
    state.conflict = false;
    await page.locator('[role="dialog"] button::-p-text(Reload request)').click();
    await page.waitForSelector('#request-status');
    assert.equal(await page.$eval('#request-status', el => el.value), 'IN_REVIEW');
    await page.select('#request-status', 'RESOLVED');
    await page.locator('[role="dialog"] button[type="submit"]').click();
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
    assert.equal(await page.$('main button::-p-text(Missing receipt)'), null);
    assert.deepEqual(state.writes.map(write => write.body), [
      { previousStatus: 'PENDING', status: 'RESOLVED' },
      { previousStatus: 'IN_REVIEW', status: 'RESOLVED' },
    ]);
    await page.select('select[aria-label="Filter by status"]', 'RESOLVED');
    await page.waitForSelector('main button::-p-text(Missing receipt)');
    await checkLayout(page, queue);
  });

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
