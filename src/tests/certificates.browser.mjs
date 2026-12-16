// Run with a local Next server. All account, certificate and sharing actions are mocked.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

const first = {
  id: 'CG-790072BE-AF52-4F28-B41D-03D0B1005408',
  lessonId: 'first',
  lessonTitle: 'Count & compare',
  moduleTitle: 'First steps',
  pathId: 'foundations',
  pathTitle: 'Cybersecurity Foundations',
  username: 'learner',
  issuedAt: '2027-01-01T00:02:00.000Z',
};
const paid = {
  ...first,
  id: 'CG-02518FF6-6509-40D5-854D-E758D8441317',
  lessonId: 'advanced',
  lessonTitle: 'Review the evidence',
  moduleTitle: 'Premium workshop',
  issuedAt: '2026-10-04T17:00:00.000Z',
};
const library = '/learn/modules?view=certificates';
const publicPath = (record) => '/learn/certificates/' + record.id;

async function setup(t, signedIn) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  await page.setViewport({ width: 320, height: 800 });
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          if (window.denyCopy) throw Error('Clipboard denied');
          window.lastCopy = text;
        },
      },
    });
    Object.defineProperty(navigator, 'share', {
      value: async (payload) => {
        window.lastShare = payload;
      },
    });
  });
  const certificates = [paid];
  const lessonsRead = [];
  const path = {
    id: first.pathId,
    title: first.pathTitle,
    level: 'Beginner',
    modules: [first, paid].map((record) => ({
      id: record.lessonId + '-module',
      title: record.moduleTitle,
      description: 'A practice module',
      premium: record === paid,
      lessons: [{ id: record.lessonId, title: record.lessonTitle, minutes: 3 }],
    })),
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const { origin, pathname } = new URL(req.url());
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    };
    const json = (data, status = 200) =>
      req.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(data),
      });
    if (req.method() === 'OPTIONS')
      return req.respond({ status: 204, headers });
    if (pathname === '/api/auth/session')
      return json({ token: signedIn ? 'test-token' : null });
    if (origin === base.origin) {
      // Exercise client-side navigation to a public verification result without a live API.
      if (
        pathname.startsWith('/_next/data/') &&
        pathname.endsWith(publicPath(first) + '.json')
      ) {
        return json({
          pageProps: { status: 200, certificate: first },
          __N_SSP: true,
        });
      }
      if (pathname.startsWith('/api/certificates/'))
        return req.respond({ status: 204 });
      if (
        pathname.startsWith('/_next/') ||
        pathname.includes('.') ||
        (req.isNavigationRequest() &&
          !pathname.startsWith('/learn/certificates/'))
      )
        return req.continue();
    }
    if (pathname.endsWith('/learning/preview'))
      return json({ paths: [path], isPremium: false, completed: [] });
    if (!signedIn || req.headers().authorization !== 'Bearer test-token')
      return json({}, 401);
    if (pathname.endsWith('/account'))
      return json({ username: first.username, role: 'USER' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/sessions')) return json({ sessions: [], limit: 1 });
    if (pathname.endsWith('/learning/catalog'))
      return json({
        paths: [path],
        completed: certificates.map((record) => record.lessonId),
        certificates,
        lastCompleted: certificates[0].lessonId,
        isPremium: false,
      });
    if (pathname.endsWith('/learning/lessons/first/check')) {
      const { answer } = JSON.parse(await req.fetchPostData());
      if (answer !== 1)
        return json({ correct: false, explanation: 'Try again.' });
      if (!certificates.includes(first)) certificates.unshift(first);
      return json({
        correct: true,
        explanation: 'One row.',
        certificate: first,
      });
    }
    if (pathname.includes('/learning/lessons/')) {
      lessonsRead.push(pathname.split('/').at(-1));
      if (!pathname.endsWith('/first')) return json({}, 403);
      return json({
        lesson: {
          id: first.lessonId,
          title: first.lessonTitle,
          intro: 'Read this file.',
          concept: 'Count carefully.',
          example: 'One row',
          exercise: 'How many?',
          takeaway: 'Check every row.',
          check: { question: 'How many rows?', options: ['None', 'One'] },
        },
      });
    }
    return req.abort();
  });
  const wait = (text) =>
    page.waitForFunction(
      (value) => document.querySelector('main')?.innerText.includes(value),
      {},
      text,
    );
  const open = (path) => page.goto(new URL(path, base).href);
  return { page, open, wait, lessonsRead };
}

async function checkActions(page, record) {
  const group = 'main [role="group"][aria-label="' + record.lessonTitle + '"]';
  const [verify, add] = await page.$$eval(group + ' a', (links) =>
    links.map((a) => a.href),
  );
  assert.equal(new URL(verify).pathname, publicPath(record));
  const linkedin = new URL(add);
  assert.equal(
    linkedin.origin + linkedin.pathname,
    'https://www.linkedin.com/profile/add',
  );
  assert.equal(linkedin.searchParams.get('certId'), record.id);
  const shared = new URL(linkedin.searchParams.get('certUrl'));
  assert.equal(shared.pathname, publicPath(record));
  assert.ok([base.origin, 'https://ctfguide.com'].includes(shared.origin));
  assert.equal(shared.search, '');
  await page.click(group + ' button');
  return shared.href;
}

test('a correct check awards one persistent certificate and prior Premium awards stay shareable', async (t) => {
  const { page, open, wait, lessonsRead } = await setup(t, true);
  const award = 'section[aria-label="Lesson certificate"]';
  await open('/learn/lessons/first');
  await wait('Knowledge check');
  const submit = 'main form button[type="submit"]';
  await page.click('main form input[type="radio"]');
  await page.click(submit);
  await wait('Not quite');
  assert.equal(await page.$(award), null);
  await page.click('main form label:last-child input');
  await page.click(submit);
  await wait('Certificate earned');
  const url = await checkActions(page, first);
  await wait('Copied');
  assert.equal(await page.evaluate(() => window.lastCopy), url);

  await page.reload();
  await page.waitForSelector(award);
  assert.equal(
    await page.$eval(award + ' h2', (el) => el.textContent),
    'Lesson certificate',
  );
  await page.click(award + ' a[href="' + library + '"]');
  await wait('Newest first');
  assert.deepEqual(
    await page.$$eval('main li code', (nodes) => nodes.map((n) => n.innerText)),
    [first.id, paid.id],
  );
  assert.ok(await page.$('main a[href="/learn/certificates"]'));
  await page.type('main input[type=search]', paid.id.toLowerCase());
  await wait('1 certificate');
  assert.equal(await page.$('main a[href="' + publicPath(first) + '"]'), null);
  await page.evaluate(() => {
    window.denyCopy = true;
  });
  const prior = await checkActions(page, paid);
  const fallback = 'main input[readonly]';
  await page.waitForSelector(fallback);
  assert.equal(await page.$eval(fallback, (el) => el.value), prior);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320,
  );

  await page.setViewport({ width: 1280, height: 850 });
  await open('/learn/lessons/advanced');
  await wait('View Premium plan');
  assert.equal(await page.$('main form'), null);
  assert.equal(await checkActions(page, paid), prior);
  assert.deepEqual(lessonsRead, ['first', 'first']);
});

test('a guest can verify a shared certificate and post its public link without signing in', async (t) => {
  const { page, open, wait } = await setup(t, false);
  await open(library);
  await wait('Sign in to see your certificates');
  assert.equal(await page.$('main li code'), null);
  await page.click('main a[href="/learn/certificates"]');
  await page.waitForSelector('#verify');
  await page.type(
    '#verify',
    'https://ctfguide.com.evil.test' + publicPath(first),
  );
  await page.click('main button[type=submit]');
  await page.waitForSelector('main [role=alert]');
  await page.$eval('#verify', (input) => input.select());
  await page.keyboard.type(
    'https://ctfguide.com' + publicPath(first).toLowerCase(),
  );
  await page.click('main button[type=submit]');
  await wait('Verified by CTFGuide');
  assert.equal(new URL(page.url()).pathname, publicPath(first));
  await wait('@' + first.username);
  const canonical = await page.$eval('link[rel=canonical]', (el) => el.href);
  assert.equal(new URL(canonical).pathname, publicPath(first));
  assert.equal(
    await page.$eval('meta[property="og:url"]', (el) => el.content),
    canonical,
  );
  assert.equal(
    await page.$eval('main a[download]', (el) => el.getAttribute('href')),
    '/api/certificates/' + first.id + '?format=pdf',
  );
  for (const [label, origin] of [
    ['Share a post on LinkedIn', 'https://www.linkedin.com'],
    ['Share on X', 'https://twitter.com'],
  ]) {
    const destination = new URL(
      await page.$eval('main a[aria-label="' + label + '"]', (el) => el.href),
    );
    assert.equal(destination.origin, origin);
    assert.equal(destination.searchParams.get('url'), canonical);
  }
  await page.click('button[aria-label="Copy certificate ID"]');
  assert.equal(await page.evaluate(() => window.lastCopy), first.id);
  await page.click('button[aria-label="More sharing options"]');
  assert.equal(await page.evaluate(() => window.lastShare.url), canonical);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
});
