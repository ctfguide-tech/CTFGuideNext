// With Next.js running, run AUTH_BASE_URL=http://localhost:3000 node src/tests/auth.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.AUTH_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const email = 'learner@example.invalid';
const password = 'TestOnly42!';
const submit = 'form button[type=submit]';
const fixtures = {
  '/account/login': [401, { success: false, message: 'Incorrect email or password' }],
  '/account/check-email': [200, { success: true }],
  '/email/send': [200, { success: true }],
  '/email/verify': [400, { success: false, message: 'Incorrect or expired code' }],
};

async function mockAuth(page) {
  const calls = [];
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const url = new URL(request.url());
    const method = request.method();
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    };
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (url.pathname === '/api/auth/session') {
      return request.respond({ status: 200, contentType: 'application/json', body: '{}' });
    }
    const path = Object.keys(fixtures).find((route) => url.pathname.endsWith(route));
    if (method === 'POST' && path) {
      calls.push({ path, data: JSON.parse(await request.fetchPostData()) });
      const [status, data] = fixtures[path];
      return request.respond({ status, headers, contentType: 'application/json', body: JSON.stringify(data) });
    }
    // Only the local app and its static assets may access the network.
    if (method === 'GET' && url.origin === base.origin) return request.continue();
    return request.abort();
  });
  return calls;
}

async function checkWidth(page, step) {
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return document.documentElement.scrollWidth > width ||
      [...document.querySelectorAll('form input, form button')].some((control) => {
        const rect = control.getBoundingClientRect();
        return rect.left < -1 || rect.right > width + 1;
      });
  });
  assert.equal(overflow, false, step + ' overflows the viewport');
}

async function waitForError(page) {
  await page.waitForFunction(() => [...document.querySelectorAll('[role="alert"]')]
    .some((el) => el.getBoundingClientRect().height && el.textContent.trim()));
}

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`email sign-in and verification at ${viewport.width}px`, async (t) => {
    const browser = await puppeteer.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setViewport(viewport);
    const calls = await mockAuth(page);

    async function open(route) {
      await Promise.all([
        page.waitForResponse((res) => new URL(res.url()).pathname === '/api/auth/session'),
        page.goto(new URL(route, base).href, { waitUntil: 'load' }),
      ]);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await checkWidth(page, route);
    }

    await open('/login');
    await page.type('#login-email', email);
    await page.type('#password', password);
    assert.equal(await page.$eval('#password', (el) => el.type), 'password');
    await page.click('button[aria-label="Show password"]');
    assert.equal(await page.$eval('#password', (el) => el.type), 'text');
    await page.click(submit);
    await waitForError(page);
    assert.deepEqual(calls.map((call) => call.path), ['/account/login']);
    assert.equal(calls[0].data.email, email);
    await checkWidth(page, 'login error');

    await open('/register');
    await page.type('#email-address', email);
    await page.type('#password', password);
    await page.type('#cpassword', password.slice(0, -1));
    await page.click(submit);
    await waitForError(page);
    assert.equal(calls.length, 1, 'mismatched passwords must not trigger a request');
    await page.type('#cpassword', password.at(-1));
    await page.click(submit);
    await page.waitForSelector('#code', { visible: true });
    assert.deepEqual(calls.slice(1).map((call) => call.path), ['/account/check-email', '/email/send']);
    assert.deepEqual(calls[2].data, { email });
    await checkWidth(page, 'verification');
    await page.type('#code', '123456');
    await page.click(submit);
    await waitForError(page);
    assert.deepEqual(calls.slice(3), [{ path: '/email/verify', data: { email, code: '123456' } }]);
    await page.click('button::-p-text(Change email)');
    await page.waitForSelector('#email-address', { visible: true });
    assert.equal(await page.$('#code'), null);
  });
}
