// Use LEADERBOARD_BASE_URL with a local Next server. All scores and accounts are fixtures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEADERBOARD_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const podium = 'main ol[aria-label="Top players by points"]';
const search = 'main input[type="search"]';
const prefixes = { all: 'lifetime', '7d': 'weekly', '30d': 'monthly' };

function scores(period) {
  const prefix = prefixes[period];
  const leaderboard = Array.from({ length: 50 }, (_, index) => {
    const rank = index + 1;
    let username = prefix + rank;
    if (rank === 4) username = 'a_very_long_player_name';
    if (rank === 17) username = 'quartzkeeper';
    return {
      rank,
      user: { username, status: 'ACTIVE', role: rank === 2 ? 'PRO' : 'USER', profileImage: '/DefaultKana.png' },
      totalPoints: 181 + (53 - rank) * 5,
    };
  });
  return { players: 58, standing: { rank: 54, points: 150, ahead: 181 }, leaderboard };
}

async function openLeaderboard(t, viewport) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport(viewport);
  await browser.setCookie({ name: 'idToken', value: 'standings-test', url: base.origin, httpOnly: true });
  const state = { periods: [], mode: 'scores' };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', async req => {
    const { origin, pathname, searchParams } = new URL(req.url());
    const json = (data, status = 200) => req.respond({
      status, headers, contentType: 'application/json', body: JSON.stringify(data),
    });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (req.method() !== 'GET') return req.abort();
    if (pathname === '/api/auth/session') return json({ token: 'standings-test' });
    if (pathname.endsWith('/account'))
      return json({ username: 'learner', points: 150, role: 'USER', profileImage: '/DefaultKana.png' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/learning/access')) return json({ isPremium: false, trialEligible: false });
    if (/\/leaderboard\/?$/.test(pathname)) {
      const period = searchParams.get('period');
      state.periods.push(period);
      if (req.headers().authorization !== 'Bearer standings-test') return json({}, 401);
      if (!Object.hasOwn(prefixes, period)) return json({}, 400);
      if (state.mode === 'error') return json({ error: 'Temporary failure' }, 503);
      if (state.mode === 'empty') return json({ players: 0, standing: null, leaderboard: [] });
      return json(scores(period));
    }
    if (origin === base.origin && (req.isNavigationRequest() || pathname.startsWith('/_next/') || pathname.includes('.')))
      return req.continue();
    return req.abort();
  });
  const navigation = await page.goto(new URL('/leaderboards', base).href);
  assert.equal(navigation.status(), 200);
  await page.waitForSelector('main h1::-p-text(Leaderboards)', { visible: true });
  return { page, state };
}

async function checkLayout(page) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  assert.ok(await page.$eval('main', main =>
    main.scrollWidth <= main.clientWidth && document.documentElement.scrollWidth <= innerWidth
  ), 'Leaderboard overflows the viewport');
}

const click = (page, title) => page.locator('main button::-p-text(' + title + ')').click();

async function checkPodium(page, period) {
  const names = [1, 2, 3].map(rank => prefixes[period] + rank);
  await page.waitForSelector(podium + ' a[href="/users/' + names[0] + '"]', { visible: true });
  const players = await page.$$eval(podium + ' > li', items =>
    items.filter(item => item.offsetWidth).map(item => item.querySelector('a')?.pathname)
  );
  assert.deepEqual(players.sort(), names.map(name => '/users/' + name).sort());
  await checkLayout(page);
}

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`leaderboard periods, podium and original ranks in search at ${viewport.width}px`, async t => {
    const { page, state } = await openLeaderboard(t, viewport);
    await checkPodium(page, 'all');
    assert.equal(state.periods.at(-1), 'all');
    for (const [title, period] of [['7 days', '7d'], ['30 days', '30d'], ['All time', 'all']]) {
      await click(page, title);
      await checkPodium(page, period);
      assert.ok(state.periods.includes(period));
    }
    await page.type(search, 'QuartzKeeper');
    const profile = 'main table tbody a[href="/users/quartzkeeper"]';
    await page.waitForSelector(profile, { visible: true });
    await page.waitForFunction(() => document.querySelectorAll('main table tbody tr').length === 1);
    const row = await page.$eval(profile, link => link.closest('tr').innerText);
    assert.match(row, /\b17\b/, 'Searching must preserve the player’s original rank');
    assert.match(row, /\b361\b/);
    await checkLayout(page);

    await page.type(search, 'nomatch');
    await page.waitForSelector('main button::-p-text(Clear search)', { visible: true });
    await page.waitForSelector(profile, { hidden: true });
    await checkLayout(page);
    await click(page, 'Clear search');
    await page.waitForFunction(() => document.querySelectorAll('main table tbody tr').length > 1);
    assert.equal(await page.$eval(search, input => input.value), '');
    await checkLayout(page);
  });
}

test('a failed period can be retried and an empty period clears the previous scores', async t => {
  const { page, state } = await openLeaderboard(t, { width: 360, height: 800 });
  await checkPodium(page, 'all');
  state.mode = 'error';
  await click(page, '7 days');
  await page.waitForSelector('main button::-p-text(Try again)', { visible: true });
  assert.equal(state.periods.at(-1), '7d');
  await checkLayout(page);
  state.mode = 'scores';
  const attempts = state.periods.length;
  await click(page, 'Try again');
  await checkPodium(page, '7d');
  assert.ok(state.periods.length > attempts);
  assert.equal(state.periods.at(-1), '7d');
  state.mode = 'empty';
  await click(page, '30 days');
  await page.waitForFunction(() => document.querySelector('main').innerText.includes('No scores yet'));
  assert.equal(state.periods.at(-1), '30d');
  assert.equal(await page.$(podium + ' li'), null);
  assert.equal(await page.$('main table tbody a[href^="/users/"]'), null);
  await checkLayout(page);
});
