// Run with a local Next.js dev server and AI_BASE_URL=http://localhost:3000.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.AI_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const first = '32557a10-8448-45e9-a501-e265c851b2af';
const second = 'c49388b9-6070-4ad1-aac8-ee3c19b2074e';
const pathFor = (id) => '/challenges/' + id + '/AI';
const hint = 'Which detail in the description is repeated?';
const input = '#challenge-ai-input';
const consent = 'button::-p-text(I understand)';
const warning = 'zero points for this challenge';

function budget(remaining) {
  return { isPremium: false, unlimited: false, tokenLimit: 10000,
    tokensRemaining: remaining, tokensUsed: 10000 - remaining };
}

test('tutor consent, metering, point notice, challenge switch and upgrades', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const posts = [];
  const unsafeImages = [];
  let role = 'USER';
  let quota = budget(8500);
  let signedIn = true;
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const url = new URL(req.url());
    const { pathname } = url;
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };
    const json = (data, status = 200) => req.respond({
      status, headers, contentType: 'application/json', body: JSON.stringify(data),
    });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers });
    if (url.origin === base.origin && pathname === '/api/auth/session') {
      return json(signedIn ? { token: 'mock-session' } : {});
    }
    if (url.origin === base.origin && req.method() === 'GET' &&
        (req.isNavigationRequest() || pathname.startsWith('/_next/') || pathname.includes('.'))) {
      return req.continue();
    }
    if (pathname.endsWith('/account')) return json({ username: 'learner', role, points: 42 });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/sessions')) return json({ sessions: [], multiSession: false, limit: 1 });
    for (const id of [first, second]) {
      const endpoint = '/challenges/' + id;
      if (pathname.endsWith(endpoint)) {
        const body = { id, title: id === first ? 'Puzzle One' : 'Puzzle Two', category: ['General'] };
        return json({ success: true, body, challenge: body });
      }
      if (pathname.endsWith(endpoint + '/submissions')) {
        return json({ points: 0, disqualifiedByAi: true, success: 'Practice solve. No points earned.' });
      }
      if (!pathname.endsWith(endpoint + '/ai')) continue;
      if (req.headers().authorization !== 'Bearer mock-session') return json({}, 401);
      if (req.method() === 'GET') {
        return json({ success: true, usedAi: false, solved: false, usage: quota });
      }
      posts.push({ id, ...JSON.parse(await req.fetchPostData()) });
      if (posts.length === 2) {
        return json({ success: false, code: 'TOKEN_LIMIT_REACHED', error: 'No tokens left',
          usage: budget(0), upgradeUrl: '/settings/billing' }, 402);
      }
      return json({ success: true, usedAi: true, disqualifiedFromPoints: true,
        response: hint + ' ![tracking](https://mock.invalid/example.png)',
        usage: quota.unlimited ? quota : budget(8000), tokensConsumed: 500 });
    }
    if (url.hostname === 'mock.invalid') unsafeImages.push(url.href);
    return req.abort();
  });

  const contains = (text) => page.waitForFunction((s) => document.body.innerText.includes(s), {}, text);
  const send = async (question) => {
    await page.type(input, question);
    await page.keyboard.press('Enter');
  };
  await page.setViewport({ width: 360, height: 640 });
  await page.goto(new URL(pathFor(first), base).href);
  await contains(warning);
  await contains('8,500 / 10,000 tokens left');
  assert.equal(await page.$(input), null);
  await page.click(consent);
  await page.waitForSelector(input);
  assert.equal(posts.length, 0, 'reading the warning must not spend tokens');
  await send('A clue please');
  await contains(hint);
  await contains('8,000 / 10,000 tokens left');
  await contains('You used an AI hint');
  assert.deepEqual(posts, [{ id: first, message: 'A clue please', history: [] }]);
  assert.equal(await page.$eval('main form', (form) => form.scrollWidth <= form.clientWidth), true);
  assert.deepEqual(unsafeImages, []);
  await page.type('#flag-submission-input', 'practice-attempt');
  await page.click('[name=submitFlag]');
  await contains('0 points (AI used)');
  await page.click('button::-p-text(Close)');
  await page.waitForSelector('[role="dialog"]', { hidden: true });

  await page.type(input, 'draft for the first puzzle');
  // Exercise a client-side navigation without a full page reload.
  await page.evaluate((path) => window.next.router.push(path), pathFor(second));
  await contains('Puzzle Two');
  await contains(warning);
  assert.equal(await page.$(input), null);
  await page.click(consent);
  await page.waitForSelector(input);
  assert.equal(await page.$eval(input, (el) => el.value), '');
  await send('A different clue please');
  await contains('Free AI token limit reached');
  assert.equal(await page.$(input), null);
  assert.ok(await page.$('main a[href="/settings/billing"]'));
  assert.deepEqual(posts[1], { id: second, message: 'A different clue please', history: [] });

  role = 'PRO';
  quota = { isPremium: true, unlimited: true, tokensRemaining: null, tokenLimit: null, tokensUsed: 18000 };
  await page.setViewport({ width: 1280, height: 850 });
  await page.reload();
  await contains('Pro · Unlimited AI');
  await contains(warning);
  assert.equal(await page.$('main a[href="/settings/billing"]'), null);
  await page.click(consent);
  await page.waitForSelector(input);
  await send('Help me reason');
  await contains(hint);
  await contains('You used an AI hint');
  assert.ok(await page.$(input));
  signedIn = false;
  await page.reload();
  await contains('Login to Access');
  assert.equal(await page.$(input), null);
  assert.equal(posts.length, 3);
});
