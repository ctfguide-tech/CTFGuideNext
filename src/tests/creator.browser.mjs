// Run with a local Next.js server. All account and creator requests use fixtures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.CREATOR_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

async function setup(t) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  await browser.setCookie({
    name: 'idToken',
    value: 'test-only',
    url: base.origin,
    httpOnly: true,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const challenge = {
    id: 'first',
    title: 'First steps',
    difficulty: 'MEDIUM',
    category: ['basic', 'other'],
    state: 'STANDARD_PENDING',
  };
  const fixtures = {
    '/api/auth/session': { token: 'test-only' },
    '/account': {
      username: 'creator',
      role: 'USER',
      points: 12540.5,
      profileImage: '/darkLogo.png',
    },
    '/account/notifications': [],
    '/stats/creator': {
      challengesCreated: 2,
      challengeViews: 26,
      challengeAttempts: 13,
      challengeSolves: 6,
    },
    '/account/challenges': [
      challenge,
      {
        ...challenge,
        id: 'second',
        title: 'Second steps',
        state: 'STANDARD_VERIFIED',
      },
    ],
    '/lessons': { lessons: [] },
    '/users/creator/writeups': [],
    '/users/creator/solvedChallenges': [],
    '/challenges/first/editor': {
      success: true,
      body: {
        ...challenge,
        content: 'Original text',
        isRoot: false,
        Hints: [{ message: 'Original hint', order: 0, penalty: 15 }],
        attachments: [{ id: 'file-1', name: 'notes.txt', size: 5 }],
      },
    },
    '/writeups/fetch/notes': {
      isOwner: true,
      id: 'notes',
      title: 'Notes',
      draft: true,
      content: 'Before editing',
    },
  };
  const writes = [];
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const { origin, pathname } = new URL(req.url());
    const json = (data, status = 200) =>
      req.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(data),
      });
    if (req.method() === 'OPTIONS')
      return req.respond({ headers, status: 204 });
    if (req.method() === 'PUT') {
      writes.push({
        pathname,
        data: JSON.parse((await req.fetchPostData()) || '{}'),
      });
      return json({ error: 'Could not save right now.' }, 500);
    }
    if (Object.hasOwn(fixtures, pathname)) return json(fixtures[pathname]);
    if (origin === base.origin && req.method() === 'GET') return req.continue();
    return req.abort();
  });
  const click = async (label, root = 'main') => {
    const element = await page.evaluateHandle(
      (root, label) =>
        [...document.querySelectorAll(root + ' button')].find(
          (e) => e.innerText.trim() === label,
        ),
      root,
      label,
    );
    await element.click();
  };
  return { page, writes, click };
}

test('creator filters and navigation show the current score at every width', async (t) => {
  const { page } = await setup(t);
  await page.goto(new URL('/create', base).href);
  await page.waitForSelector('[aria-label="Edit First steps"]');
  const points =
    'nav[aria-label="Main"] a[aria-label="12,540.5 points, view leaderboards"]';
  await page.waitForSelector(points);
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewport({ width, height: 840 });
    assert.equal(
      await page.$eval(
        points,
        (e) => e.checkVisibility() && e.getAttribute('href'),
      ),
      '/leaderboards',
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.select('select[aria-label="Filter by status"]', 'Published');
  assert.equal(await page.$$eval('article', (a) => a.length), 1);
  assert.ok(await page.$('article a[href="/challenges/second"]'));
  await page.type('input[type=search]', 'first');
  await page.waitForSelector('main [role=status]');
  assert.equal(await page.$$eval('article', (a) => a.length), 0);
  await page.click('nav[aria-label="Main"] button[aria-expanded=false]');
  await page.waitForFunction(() =>
    [...document.querySelectorAll('nav a[href="/groups"]')].some((a) =>
      a.checkVisibility(),
    ),
  );
});

test('an edit preserves private answers and attachments and keeps changes on a failed request', async (t) => {
  const { page, writes, click } = await setup(t);
  await page.goto(new URL('/create/edit?id=first', base).href);
  await page.waitForSelector('#hint-1');
  assert.equal(await page.$eval('#hint-1', (e) => e.value), 'Original hint');
  assert.equal(await page.$eval('#solution', (e) => e.value), '');
  await page.focus('#content');
  await page.keyboard.press('End');
  await page.type('#content', ' updated');
  await click('Submit for review');
  await page.waitForSelector('[role=dialog]');
  await click('Submit challenge', '[role=dialog]');
  await page.waitForSelector('main [role=alert]');
  assert.equal(writes.length, 1);
  const { pathname, data } = writes[0];
  assert.equal(pathname, '/challenges/first');
  assert.ok(!('keyword' in data));
  assert.deepEqual(data.fileIds, ['file-1']);
  assert.deepEqual(data.category, ['basic', 'other']);
  assert.deepEqual(data.penalties, [15]);
  assert.deepEqual(data.hints, ['Original hint']);
  assert.equal(
    await page.$eval('#content', (e) => e.value),
    'Original text updated',
  );
});

test('a failed writeup save does not publish an earlier draft', async (t) => {
  const { page, writes, click } = await setup(t);
  await page.goto(new URL('/create/editor?cid=notes', base).href);
  await page.waitForSelector('#content');
  await page.focus('#content');
  await page.keyboard.press('End');
  await page.type('#content', ' with changes');
  await click('Publish');
  await page.waitForSelector('[role=dialog]');
  await click('Publish writeup', '[role=dialog]');
  await page.waitForSelector('main [role=alert]');
  assert.deepEqual(
    writes.map((w) => w.pathname),
    ['/writeups/notes'],
  );
  assert.equal(writes[0].data.content, 'Before editing with changes');
  assert.match(
    await page.$eval('main', (e) => e.innerText),
    /Could not save right now/,
  );
});
