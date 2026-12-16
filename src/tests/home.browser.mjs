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

    assert.ok(await page.$('#community a[href="/register"]'));
    assert.equal(await page.$('main form, main a[href="/practice"]'), null);

    await page.click(signup);
    await page.waitForSelector('main form input[type="email"]', {
      visible: true,
    });
    assert.equal(new URL(page.url()).pathname, '/register');
  });
}
