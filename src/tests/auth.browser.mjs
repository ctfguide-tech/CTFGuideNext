// Start Next.js with NEXT_PUBLIC_GOOGLE_CLIENT_ID set (a placeholder works).
// Run AUTH_BASE_URL=http://localhost:3000 node src/tests/auth.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.AUTH_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const email = 'learner@example.invalid';
const password = 'TestOnly42!';
const submit = 'form button[type=submit]';
const sessionToken = 'mock-session';
const googleEmail = 'google@example.invalid';
const googleCredential = `mock.${Buffer.from(JSON.stringify({ email: googleEmail })).toString('base64url')}.mock`;
const googleScript = `
  window.google = { accounts: { id: {
    initialize({ callback }) { this.callback = callback; },
    renderButton(container, { width, text, theme }) {
      const button = document.createElement('button');
      button.id = 'mock-google';
      button.textContent = text === 'continue_with' ? 'Continue with Google' : 'Sign in';
      button.dataset.theme = theme;
      button.style.width = width + 'px';
      button.style.height = '40px';
      button.onclick = () => this.callback({ credential: '${googleCredential}' });
      container.replaceChildren(button);
    }
  } } };
`;
const fixtures = {
  '/account/login': [401, { success: false, message: 'Incorrect email or password' }],
  '/account/check-email': [200, { success: true }],
  '/email/send': [200, { success: true }],
  '/email/verify': [400, { success: false, message: 'Incorrect or expired code' }],
};

async function mockAuth(page) {
  const calls = [];
  const responses = { ...fixtures };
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
    if (url.origin === 'https://accounts.google.com' && url.pathname === '/gsi/client') {
      return request.respond({ status: 200, contentType: 'application/javascript', body: googleScript });
    }
    if (url.origin === base.origin && url.pathname === '/api/auth/session') {
      if (method === 'POST') {
        const data = JSON.parse(await request.fetchPostData());
        calls.push({ path: url.pathname, data });
        return request.respond({
          status: 200, contentType: 'application/json', body: '{"ok":true}',
          headers: { 'Set-Cookie': `idToken=${sessionToken}; Path=/; HttpOnly; SameSite=Lax` },
        });
      }
      return request.respond({ status: 200, contentType: 'application/json', body: '{}' });
    }
    const path = Object.keys(fixtures).find((route) => url.pathname.endsWith(route));
    if (method === 'POST' && path) {
      calls.push({ path, data: JSON.parse(await request.fetchPostData()) });
      const [status, data] = responses[path];
      return request.respond({ status, headers, contentType: 'application/json', body: JSON.stringify(data) });
    }
    // Only the local app and its static assets may access the network.
    if (method === 'GET' && url.origin === base.origin) return request.continue();
    return request.abort();
  });
  return { calls, responses };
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

async function checkGoogleButton(page) {
  await page.waitForSelector('[data-google-button] #mock-google', { visible: true });
  const result = await page.$eval('[data-google-button]', (surface, submitSelector) => {
    const { width, height } = surface.getBoundingClientRect();
    const primary = document.querySelector(submitSelector).getBoundingClientRect();
    const google = surface.querySelector('#mock-google');
    const controls = surface.querySelectorAll('button, a[href], [role="button"], [tabindex="0"]');
    return {
      label: surface.innerText.trim(),
      theme: google.dataset.theme,
      visible: google.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
      controls: [...controls].map((control) => control.id),
      size: [width, height],
      submitSize: [primary.width, primary.height],
    };
  }, submit);
  assert.equal(result.label, 'Continue with Google');
  assert.equal(result.theme, 'filled_black');
  assert.ok(result.visible, 'Hidden Google controls can be blocked by popup protection');
  assert.deepEqual(result.controls, ['mock-google']);
  assert.deepEqual(result.size, result.submitSize, 'Google and submit buttons should match');
}

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`email and Google sign-in and registration at ${viewport.width}px`, async (t) => {
    const browser = await puppeteer.launch({ ignoreDefaultArgs: ['--disable-popup-blocking'] });
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setViewport(viewport);
    const { calls, responses } = await mockAuth(page);

    async function open(route) {
      await Promise.all([
        page.waitForResponse((res) => new URL(res.url()).pathname === '/api/auth/session'),
        page.goto(new URL(route, base).href, { waitUntil: 'load' })
          .then((response) => assert.equal(response.status(), 200, route + ' failed to load')),
      ]);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await checkWidth(page, route);
    }

    await open('/login');
    await checkGoogleButton(page);
    await page.focus(submit);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'mock-google');
    await page.keyboard.press('Enter');
    await waitForError(page);
    assert.deepEqual(calls, [{
      path: '/account/login',
      data: { email: googleEmail, accountType: 'GOOGLE', credential: googleCredential },
    }]);
    assert.equal(await page.$eval('[role="alert"]', (el) => el.innerText), fixtures['/account/login'][1].message);
    assert.equal(new URL(page.url()).pathname, '/login');

    calls.length = 0;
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
    assert.equal(await page.$eval('#email-address', (el) => el.value), email);

    responses['/email/verify'] = [200, { success: true }];
    await page.click(submit);
    await page.waitForSelector('#code', { visible: true });
    assert.equal(await page.$eval('#code', (el) => el.value), '');
    await page.type('#code', '654321');
    await page.click(submit);
    await page.waitForSelector('#onboarding-username', { visible: true });
    assert.deepEqual(calls.at(-1), { path: '/email/verify', data: { email, code: '654321' } });

    calls.length = 0;
    await open('/register');
    await checkGoogleButton(page);
    await page.click('[data-google-button]');
    await page.waitForSelector('#onboarding-username', { visible: true });
    assert.deepEqual(calls, [{ path: '/account/check-email', data: { email: googleEmail } }]);

    calls.length = 0;
    responses['/account/login'] = [200, {
      success: true,
      token: sessionToken,
      body: { username: 'learner', accountType: 'EMAIL', role: 'USER' },
    }];
    await open('/login');
    await page.type('#login-email', email);
    await page.type('#password', password);
    await page.click(submit);
    await page.waitForFunction(() => location.pathname === '/dashboard');
    assert.deepEqual(calls, [
      { path: '/account/login', data: { email, password, accountType: 'EMAIL' } },
      { path: '/api/auth/session', data: { token: sessionToken } },
    ]);
    assert.equal(await page.evaluate(() => localStorage.getItem('username')), 'learner');
  });
}
