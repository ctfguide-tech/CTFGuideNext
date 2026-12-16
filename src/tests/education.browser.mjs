// With Next.js running, run EDUCATION_BASE_URL=http://localhost:3000 node src/tests/education.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.EDUCATION_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

async function checkDemo(page, path) {
  const videos = await page.$$eval('video', (elements) =>
    elements.map((video) => ({
      path: new URL(video.src || video.querySelector('source').src).pathname,
      controls: video.controls,
      paused: video.paused,
      autoplay: video.autoplay,
    })),
  );
  assert.deepEqual(videos, [
    { path, controls: true, paused: true, autoplay: false },
  ]);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}

for (const viewport of [
  { width: 320, height: 640 },
  { width: 1440, height: 900 },
]) {
  test(`educators can switch demos and estimate semester costs at ${viewport.width}px`, async (t) => {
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
      page.goto(new URL('/education', base).href),
    ]);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.equal(await page.$$eval('h1', (headings) => headings.length), 1);
    assert.match(
      await page.$eval('h1', (el) => getComputedStyle(el).fontFamily),
      /inter/i,
    );
    for (const href of [
      '/login',
      '/register',
      '#pricing',
      'mailto:staff@ctfguide.com',
    ]) {
      assert.ok(
        await page.$$eval(`a[href="${href}"]`, (links) =>
          links.some((link) => link.checkVisibility()),
        ),
        `Missing visible link to ${href}`,
      );
    }

    const logos = await page.$$eval(
      'ul[aria-label="Schools and universities"] img',
      async (images) =>
        Promise.all(
          images.map(async (image) => {
            await image.decode();
            const { left, right } = image.getBoundingClientRect();
            return (
              image.naturalWidth > 0 &&
              left >= 0 &&
              right <= innerWidth &&
              getComputedStyle(image).filter.includes('invert(')
            );
          }),
        ),
    );
    assert.deepEqual(logos, [true, true, true, true]);
    const tabs = await page.$$('[role="tab"]');
    assert.equal(tabs.length, 3);
    await checkDemo(page, '/aigrader.mp4');
    await tabs[1].click();
    await checkDemo(page, '/videoproof.mp4');
    await page.keyboard.press('ArrowDown');
    await checkDemo(page, '/terminalproof.mp4');

    const count = '#pricing #studentCount';
    const estimate = () =>
      page.$eval('output[for="studentCount"]', (el) => el.value.trim());
    assert.equal(await estimate(), '$10');
    await page.focus(count);
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    assert.equal(await page.$eval(count, (input) => input.value), '');
    await page.keyboard.press('Tab');
    assert.equal(await page.$eval(count, (input) => input.value), '1');
    await page.$eval(count, (input) => input.select());
    await page.keyboard.type('25');
    assert.equal(await estimate(), '$250');
  });
}
