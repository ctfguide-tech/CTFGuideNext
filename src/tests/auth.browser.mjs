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
const googleButton = 'button[type="button"][data-google-button]';
const googleCredential = { accessToken: 'mock-access-token' };
const userInfo = 'https://openidconnect.googleapis.com/v1/userinfo';
const userInfoRequest = { path: userInfo, authorization: 'Bearer ' + googleCredential.accessToken };
const googleLoginRequest = {
  path: '/account/login',
  data: { email: googleEmail, accountType: 'GOOGLE', credential: googleCredential },
};
const googleScript = `
  window.google = { accounts: { oauth2: {
    initTokenClient({ callback, error_callback }) {
      window.googleReady = true;
      return {
        requestAccessToken() {
          // Exercise Chrome's actual popup policy without loading any external page.
          const outcome = window.nextGoogleOutcome;
          delete window.nextGoogleOutcome;
          const popup = outcome !== 'popup_failed_to_open' && window.open('about:blank', '_blank', 'popup');
          if (popup) popup.close();
          setTimeout(() => {
            if (!popup) error_callback({ type: 'popup_failed_to_open' });
            else if (outcome === 'popup_closed') error_callback({ type: outcome });
            else callback({ access_token: '${googleCredential.accessToken}', token_type: 'Bearer' });
            window.lastGoogleOutcome = popup ? (outcome || 'success') : 'popup_failed_to_open';
          }, 0);
        }
      };
    }
  } } };
`;
const fixtures = {
  '/account/login': [401, { success: false, message: 'Incorrect email or password' }],
  '/account/register': [200, { success: true, token: sessionToken }],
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
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    };
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (url.origin === 'https://accounts.google.com' && url.pathname === '/gsi/client') {
      return request.respond({ status: 200, contentType: 'application/javascript', body: googleScript });
    }
    if (method === 'GET' && url.href === userInfo) {
      calls.push({ path: url.href, authorization: request.headers().authorization });
      return request.respond({
        status: 200, headers, contentType: 'application/json',
        body: JSON.stringify({ sub: 'test-user', email: googleEmail, email_verified: true }),
      });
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
  await page.waitForFunction(() => [...document.querySelectorAll('form [role="alert"]')]
    .some((el) => el.getBoundingClientRect().height && el.textContent.trim()));
}

async function checkGoogleButton(page) {
  await page.waitForFunction(() => window.googleReady);
  await page.waitForSelector(googleButton + ':enabled', { visible: true });
  const result = await page.$eval(googleButton, (button, submitSelector) => {
    button.scrollIntoView({ block: 'center', behavior: 'instant' });
    const { x, y, width, height } = button.getBoundingClientRect();
    const primary = document.querySelector(submitSelector).getBoundingClientRect();
    const icon = button.querySelector('svg[aria-hidden="true"]');
    return {
      label: button.innerText.trim(),
      iconVisible: icon?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
      hitTarget: button.contains(document.elementFromPoint(x + width / 2, y + height / 2)),
      size: [width, height],
      submitSize: [primary.width, primary.height],
    };
  }, submit);
  assert.equal(result.label, 'Continue with Google');
  assert.ok(result.iconVisible, 'Google logo must be visible');
  assert.ok(result.hitTarget, 'The native Google button must receive clicks directly');
  assert.equal(await page.$('main iframe'), null);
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
    for (const outcome of ['popup_closed', 'popup_failed_to_open']) {
      await page.evaluate((value) => { window.nextGoogleOutcome = value; }, outcome);
      await page.click(googleButton);
      await page.waitForFunction((value) => window.lastGoogleOutcome === value, {}, outcome);
      await page.waitForSelector(googleButton + ':enabled', { visible: true });
      if (outcome === 'popup_failed_to_open') {
        await waitForError(page);
        assert.match(await page.$eval('form [role="alert"]', (el) => el.innerText), /pop-?ups/i);
      } else {
        assert.equal(await page.$('form [role="alert"]'), null);
      }
      assert.deepEqual(calls, [], outcome + ' should not submit credentials');
    }
    await page.focus(submit);
    await page.keyboard.press('Tab');
    assert.ok(await page.$(googleButton + ':focus'));
    await page.keyboard.press('Enter');
    await page.waitForFunction((message) => document.querySelector('form [role="alert"]')?.innerText === message,
      {}, fixtures['/account/login'][1].message);
    assert.deepEqual(calls, [userInfoRequest, googleLoginRequest]);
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
    await page.click(googleButton);
    await page.waitForSelector('#onboarding-username', { visible: true });
    assert.deepEqual(calls, [userInfoRequest, { path: '/account/check-email', data: { email: googleEmail } }]);
    await page.type('#onboarding-username', 'learner');
    // Use the native setter so React sees the change, independent of the browser's date format.
    await page.$eval('#onboarding-birthday', (input) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '2000-01-01');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('#onboarding-legal');
    await page.click('button::-p-text(Start Hacking)');
    await page.waitForFunction(() => location.pathname === '/dashboard');
    const registration = calls[2];
    assert.equal(registration.path, '/account/register');
    assert.equal(registration.data.email, googleEmail);
    assert.equal(registration.data.accountType, 'GOOGLE');
    assert.deepEqual(registration.data.credential, googleCredential);
    assert.deepEqual(calls.slice(3), [{ path: '/api/auth/session', data: { token: sessionToken } }]);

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

    calls.length = 0;
    responses['/account/login'][1].body.accountType = 'GOOGLE';
    await open('/login');
    await checkGoogleButton(page);
    await page.focus(googleButton);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname === '/dashboard');
    assert.deepEqual(calls, [
      userInfoRequest, googleLoginRequest,
      { path: '/api/auth/session', data: { token: sessionToken } },
    ]);
  });
}
