// Local Next.js dev server only. All account and session calls use fixtures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.AUTH_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const submit = 'form button[type="submit"]';
const username = '#onboarding-username';
const birthday = '#onboarding-birthday';
const email = 'learner@example.invalid';
const password = 'TestOnly42!';

test('verified profile, validation, account conflicts and session recovery', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const attempts = [];
  let sessions = 0;
  let release;
  const pending = new Promise((resolve) => {
    release = resolve;
  });
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const url = new URL(request.url());
    const method = request.method();
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    };
    const reply = (status, body = {}, extra = {}) =>
      request.respond({
        status,
        contentType: 'application/json',
        headers: { ...headers, ...extra },
        body: JSON.stringify(body),
      });
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (url.origin === base.origin && url.pathname === '/api/auth/session') {
      if (method === 'GET') return reply(200);
      assert.deepEqual(JSON.parse(await request.fetchPostData()), {
        token: 'fixture-token',
      });
      if (++sessions === 1) return reply(503);
      return reply(
        200,
        { ok: true },
        {
          'Set-Cookie': 'idToken=fixture-token; Path=/; HttpOnly; SameSite=Lax',
        },
      );
    }
    if (
      method === 'POST' &&
      /\/(account\/check-email|email\/(send|verify))$/.test(url.pathname)
    ) {
      return reply(200, { success: true });
    }
    if (method === 'POST' && url.pathname.endsWith('/account/register')) {
      attempts.push(JSON.parse(await request.fetchPostData()));
      if (attempts.length === 1)
        return reply(409, { error: 'Username already exists' });
      if (attempts.length === 2) return reply(503);
      await pending;
      return reply(200, { success: true, token: 'fixture-token' });
    }
    if (method === 'GET' && url.origin === base.origin)
      return request.continue();
    return request.abort();
  });

  const text = (value) =>
    page.waitForFunction(
      (str) => document.body.innerText.includes(str),
      {},
      value,
    );
  const fill = async (selector, value) => {
    await page.$eval(
      selector,
      (input, next) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        ).set.call(input, next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      },
      value,
    );
  };
  async function verify() {
    await page.click(submit);
    await page.waitForSelector('#code');
    await page.type('#code', '654321');
    await page.click(submit);
    await page.waitForSelector(username);
  }
  await page.goto(new URL('/onboarding', base).href, {
    waitUntil: 'networkidle2',
  });
  assert.equal(new URL(page.url()).pathname, '/register');
  await page.type('#email-address', email);
  await page.type('#password', password);
  await page.type('#cpassword', password);
  await verify();
  await page.click('button[aria-label="Change account"]');
  await page.waitForSelector('#email-address');
  assert.equal(
    await page.$eval('#email-address', (input) => input.value),
    email,
  );
  await verify();
  assert.equal(await page.$$eval('main', (elements) => elements.length), 1);
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 690],
  ]) {
    await page.setViewport({ width, height });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth > innerWidth ||
        [...document.querySelectorAll('form input, form button')].some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.left < 0 || rect.right > innerWidth;
        }),
    );
    assert.equal(overflow, false, 'Overflow at ' + width);
    if (process.env.ONBOARDING_SCREENSHOTS)
      await page.screenshot({
        path:
          process.env.ONBOARDING_SCREENSHOTS + '/onboarding-' + width + '.png',
        fullPage: true,
      });
  }

  await page.click(submit);
  await page.waitForSelector('#onboarding-username:focus');
  assert.equal(
    await page.$$eval('input[aria-invalid=true]', (fields) => fields.length),
    3,
  );
  await fill(username, 'test!');
  await fill(birthday, '2090-01-01');
  await page.click('#onboarding-legal');
  await page.click(submit);
  await text('Use only letters and numbers.');
  await text('at least 13 years old to join');
  assert.equal(attempts.length, 0);
  await fill(username, 'Taken');
  await fill(birthday, '2000-01-01');
  await page.type('#onboarding-firstname', 'Luca');
  await page.focus(username);
  await page.keyboard.press('Enter');
  await text('That username is taken.');
  assert.equal(
    await page.$eval(username, (el) => el === document.activeElement),
    true,
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem('username')),
    null,
  );
  await fill(username, 'Learner');
  await page.click(submit);
  await text('We couldn’t create your account.');
  await page.click(submit);
  await page.waitForSelector('form[aria-busy=true] button:disabled');
  await page.$eval('form', (form) => form.requestSubmit());
  release();
  await text('We couldn’t save your session.');
  assert.equal(attempts.length, 3);
  assert.deepEqual(attempts[2], {
    email,
    password,
    accountType: 'EMAIL',
    username: 'learner',
    firstName: 'Luca',
    lastName: '',
    birthday: '2000-01-01',
  });
  assert.equal(
    await page.evaluate(() => localStorage.getItem('username')),
    null,
  );
  await page.click(submit);
  await page.waitForFunction(() => location.pathname === '/dashboard');
  assert.equal(attempts.length, 3, 'session retry must not register twice');
  assert.equal(sessions, 2);
  assert.equal(
    await page.evaluate(() => localStorage.getItem('username')),
    'learner',
  );
});
