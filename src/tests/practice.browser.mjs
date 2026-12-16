// Run with PRACTICE_BASE_URL pointing to a local Next.js server.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.PRACTICE_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

const sample = {
  category: ['Forensics'], difficulty: 'EASY', creator: 'ace', views: 15, upvotes: 4, downvotes: 0,
};
const fixtures = {
  '/api/auth/session': { token: 'practice-test' },
  '/account': { username: 'learner', role: 'USER', points: 100, profileImage: '/darkLogo.png' },
  '/account/notifications': [],
  '/learning/access': { isPremium: false, trialEligible: false },
  '/users/ace': { username: 'ace', role: 'USER', profileImage: '/darkLogo.png' },
  '/challenges': { result: [
    { ...sample, id: 'a', title: 'An old image', solved: true },
    { ...sample, id: 'b', title: 'Packet history', solved: false },
    { ...sample, id: 'c', title: 'Cookies', category: ['Web'] },
    { ...sample, id: 'd', title: 'Recover the missing files from the archive', difficulty: 'HARD' },
    { ...sample, id: 'e', title: 'Private image', private: true },
  ] },
};

test('Practice combines filters, clears empty results and links only public challenges', async t => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await browser.setCookie({ name: 'idToken', value: 'practice-test', url: base.origin, httpOnly: true });
  const headers = {
    'Access-Control-Allow-Origin': base.origin, 'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', req => {
    const { origin, pathname } = new URL(req.url());
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (req.method() !== 'GET') return req.abort();
    const key = Object.keys(fixtures).find(path => pathname.endsWith(path));
    if (key) return req.respond({ headers, contentType: 'application/json', body: JSON.stringify(fixtures[key]) });
    if (origin === base.origin && (req.isNavigationRequest() || pathname.startsWith('/_next/') || pathname.includes('.')))
      return req.continue();
    return req.abort();
  });

  const links = 'main a[href^="/challenges/"]';
  async function checkResults(...ids) {
    await page.waitForFunction((sel, n) => document.querySelectorAll(sel).length === n, {}, links, ids.length);
    const paths = await page.$$eval(links, cards => cards.map(card => card.pathname).sort());
    assert.deepEqual(paths, ids.map(id => '/challenges/' + id));
    assert.ok(await page.$eval('main', el =>
      el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth
    ), 'Practice overflows at ' + page.viewport().width + 'px');
  }

  for (const width of [360, 1440]) {
    await page.setViewport({ width, height: 850 });
    await page.goto(new URL('/practice', base).href);
    await page.waitForSelector(links, { visible: true });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await checkResults('a', 'b', 'c', 'd');
    assert.equal(await page.$eval('main [role=status]', el => el.textContent), '4 challenges');
    assert.match(await page.$eval(links, el => el.innerText), /Solved/);
    await page.select('#difficulty', 'easy');
    await checkResults('a', 'b', 'c');
    await page.select('#sort-category', 'forensics');
    await checkResults('a', 'b');
    await page.select('#solved-filter', 'solved');
    await checkResults('a');
    await page.select('#solved-filter', 'unsolved');
    await checkResults('b');
    await page.reload();
    await checkResults('b');
    await page.type('#search', 'IMAGE');
    await checkResults();
    await page.locator('main button::-p-text(Clear filters)').click();
    await checkResults('a', 'b', 'c', 'd');
    assert.equal(await page.$eval('#search', input => input.value), '');
    await page.type('#search', 'IMAGE');
    await checkResults('a');
  }
  const challenges = fixtures['/challenges'];
  fixtures['/challenges'] = { error: 'Unavailable' };
  await page.reload();
  await page.waitForSelector('main [role=alert]');
  fixtures['/challenges'] = challenges;
  await page.locator('main button::-p-text(Try again)').click();
  await checkResults('a', 'b', 'c', 'd');
});
