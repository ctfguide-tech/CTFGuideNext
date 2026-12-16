// With Next.js running, run HOME_BASE_URL=http://localhost:3000 node src/tests/home.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.HOME_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const signup = 'main a[href="/register"]';

for (const viewport of [
  { width: 320, height: 640 },
  { width: 1440, height: 900 },
]) {
  test(`visitors can start registration from the homepage at ${viewport.width}px`, async (t) => {
    const browser = await puppeteer.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setViewport(viewport);
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      const { origin, pathname } = new URL(request.url());
      if (origin !== base.origin || request.method() !== 'GET')
        return request.abort();
      if (pathname === '/api/auth/session') {
        return request.respond({
          status: 200,
          contentType: 'application/json',
          body: '{}',
        });
      }
      return request.continue();
    });

    await Promise.all([
      page.waitForResponse(
        (res) => new URL(res.url()).pathname === '/api/auth/session',
      ),
      page.goto(base.href),
    ]);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      'homepage must fit the viewport',
    );
    assert.equal(await page.$$eval('h1', (headings) => headings.length), 1);
    assert.match(
      await page.$eval('body', (body) => body.innerText),
      /since\s+2019/i,
    );
    const companies = await page.$$eval(
      'main img[src^="/companies/"]',
      async (logos) => {
        await Promise.all(logos.map((logo) => logo.decode()));
        return logos.map((logo) => logo.alt);
      },
    );
    assert.deepEqual(companies, ['J.P. Morgan', 'Anduril', 'Amazon']);
    assert.equal(await page.$('video, [autoplay]'), null);
    assert.deepEqual(
      await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a instanceof CSSAnimation && a.playState === 'running')
          .map((a) => a.animationName),
      ),
      [],
    );

    const fonts = await page.$$eval('main :is(h1, h2, p, a)', (elements) => [
      ...new Set(elements.map((el) => getComputedStyle(el).fontFamily)),
    ]);
    assert.equal(
      fonts.length,
      1,
      'headings, copy and links should use the same font',
    );
    assert.match(fonts[0], /inter/i);

    for (const selector of [
      'header a[href="/register"]',
      signup,
      'main a[href="#community"]',
    ]) {
      const clickable = await page.$eval(selector, (link) => {
        const { left, right, top, bottom } = link.getBoundingClientRect();
        return (
          link.checkVisibility({
            checkOpacity: true,
            checkVisibilityCSS: true,
          }) &&
          left >= 0 &&
          top >= 0 &&
          right <= innerWidth &&
          bottom <= innerHeight &&
          link.contains(
            document.elementFromPoint((left + right) / 2, (top + bottom) / 2),
          )
        );
      });
      assert.ok(clickable, selector + ' should be usable without scrolling');
    }

    assert.match(
      await page.$eval('#community', (section) => section.innerText),
      /3K\+ members/,
    );
    assert.ok(await page.$('#community a[href="/register"]'));
    assert.equal(await page.$('main form, main a[href="/practice"]'), null);

    await page.click(signup);
    await page.waitForSelector('main form input[type="email"]', {
      visible: true,
    });
    assert.equal(new URL(page.url()).pathname, '/register');
  });
}

test('the podium centers first place and keeps all scores visible when avatars fail', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const leaders = [
    {
      rank: 1,
      username: 'winner',
      points: 4400,
      profileImage: '/test-avatar.png',
    },
    { rank: 2, username: 'runnerup', points: 3200 },
    { rank: 3, username: 'player_with_a_long_username', points: 2100 },
  ];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const { origin, pathname } = new URL(request.url());
    if (origin !== base.origin || request.method() !== 'GET')
      return request.abort();
    if (pathname.endsWith('/index.json')) {
      return request.respond({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          pageProps: { community: { leaders } },
          __N_SSG: true,
        }),
      });
    }
    if (pathname === '/test-avatar.png') return request.abort();
    if (pathname === '/api/auth/session') {
      return request.respond({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      });
    }
    return request.continue();
  });
  await page.goto(new URL('/login', base).href, { waitUntil: 'networkidle2' });
  await page.evaluate(() => window.next.router.push('/'));
  await page.waitForSelector('#community [data-rank="1"]');
  await page.evaluate(() =>
    document
      .getElementById('community')
      .scrollIntoView({ behavior: 'instant' }),
  );
  await page.waitForSelector('#community img', { hidden: true });
  for (const width of [320, 500, 540, 1440]) {
    await page.setViewport({ width, height: 900 });
    const [first, second, third] = await page.$$eval('#community li', (items) =>
      items.map((item) => {
        const { x, top } = item
          .querySelector('svg:last-child')
          .getBoundingClientRect();
        return { x, top, text: item.innerText };
      }),
    );
    assert.match(first.text, /WI\s+winner\s+4,400 pts/);
    assert.match(second.text, /3,200 pts/);
    assert.match(third.text, /2,100 pts/);
    assert.ok(second.x < first.x && first.x < third.x);
    assert.ok(first.top < second.top && second.top < third.top);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
});
