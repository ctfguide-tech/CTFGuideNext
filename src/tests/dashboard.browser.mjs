// With a local Next.js server running, use DASHBOARD_BASE_URL=http://localhost:3000 node src/tests/dashboard.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.DASHBOARD_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

test('daily streak, challenges, and Pro offer use real API state', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await browser.setCookie({ name: 'idToken', value: 'test-only', url: base.origin });
  const account = {
    username: 'ace', profileImage: '/darkLogo.png', role: 'USER', points: 1350, rank: 15,
    hasCompletedOnboarding: true,
  };
  const streak = { current: 5, best: 12, totalSolves: 34, todayCount: 0, solvedToday: false };
  const challenges = [
    { id: 'a', title: 'An Old Image', category: ['Forensics'], creator: 'sim', upvotes: 21, downvotes: 0, difficulty: 'EASY', views: 745 },
    { id: 'b', title: 'Byte-Sized Art', category: ['Programming'], creator: 'debug', upvotes: 7, downvotes: 1, difficulty: 'MEDIUM', views: 364 },
  ];
  const fixtures = {
    '/api/auth/session': { token: 'test-only' },
    '/account': account,
    '/account/notifications': [],
    '/account/streak': streak,
    '/challenges/dash/recommended': challenges,
    '/challenges/dash/popular': [
      { ...challenges[0], id: 'c', title: 'CTFZip', difficulty: 'HARD' },
      { ...challenges[1], id: 'd', title: 'Deep Burrow', category: ['Cryptography'] },
    ],
    '/activityFeed/': { activityFeed: challenges.map(({ title, id, creator }) =>
      ({ challengeName: title, challengeId: id, userName: creator })) },
  };
  const requested = new Set();
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = new URL(req.url());
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    };
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    requested.add(url.pathname);
    const key = Object.keys(fixtures).find((path) => url.pathname.endsWith(path));
    if (key) {
      return req.respond({
        headers, status: fixtures[key] ? 200 : 500,
        contentType: 'application/json', body: JSON.stringify(fixtures[key]),
      });
    }
    if (url.origin === base.origin && req.method() === 'GET') return req.continue();
    return req.abort();
  });

  const dashboard = new URL('/dashboard', base).href;
  const progress = '[role=progressbar][aria-label="Streak milestone"]';
  await page.goto(dashboard);
  await page.waitForSelector(progress);
  await page.waitForSelector('main aside a[href="/settings/billing"]');
  await page.waitForSelector('main a[href="/challenges/c"]');
  await page.waitForSelector('a[aria-label="ace profile"]');
  assert.match(await page.$eval('main aside', (el) => el.innerText), /Global Feed/);
  assert.match(await page.$eval('main', (el) => el.innerText), /Recommended Challenges/);
  assert.deepEqual(await page.$eval(progress, (p) => [p.ariaValueNow, p.ariaValueMax]), ['5', '7']);
  assert.match(await page.$eval('main', (el) => el.innerText), /reach day 6/);
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewport({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow at ${width}`);
    if (process.env.DASHBOARD_SCREENSHOTS) {
      await page.screenshot({ path: `${process.env.DASHBOARD_SCREENSHOTS}/dashboard-${width}.png`, fullPage: true });
    }
  }

  account.role = 'PRO';
  fixtures['/account/streak'] = null;
  await page.reload();
  await page.waitForSelector('main button::-p-text(Try again)');
  assert.equal(await page.$(progress), null);
  fixtures['/account/streak'] = { ...streak, current: 7, todayCount: 2, solvedToday: true };
  await page.click('main button::-p-text(Try again)');
  await page.waitForSelector(progress);
  await page.waitForSelector('a[aria-label="ace profile"]');
  assert.deepEqual(await page.$eval(progress, (p) => [p.ariaValueNow, p.ariaValueMax]), ['7', '14']);
  assert.match(await page.$eval('main', (el) => el.innerText), /Daily goal complete/);
  assert.equal(await page.$('main aside a[href="/settings/billing"]'), null);

  account.profileImage = '';
  account.points = 0;
  account.rank = '???';
  fixtures['/account/streak'] = { current: 0, best: 0, totalSolves: 0, todayCount: 0, solvedToday: false };
  await page.reload();
  await page.waitForSelector('button[aria-label="Hide getting started"]');
  assert.deepEqual(await page.$eval(progress, (p) => [p.ariaValueNow, p.ariaValueMax]), ['0', '3']);
  assert.match(await page.$eval('main', (el) => el.innerText), /start your streak/);
  await page.click('button[aria-label="Hide getting started"]');
  assert.equal(await page.$('button[aria-label="Hide getting started"]'), null);
  fixtures['/account/streak'] = { current: 1, best: 1, totalSolves: 1, todayCount: 1, solvedToday: true };
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForSelector(progress + '[aria-valuenow="1"]');
  assert.match(await page.$eval('main', (el) => el.innerText), /You solved 1 challenge today/);
  assert.equal([...requested].some((route) => route.includes('weeklyTimeProgress')), false);
});
