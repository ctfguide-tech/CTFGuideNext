// Start Next locally and run AUTH_BASE_URL=http://localhost:3000 node --test src/tests/passkeys.browser.mjs
import assert from 'node:assert/strict';
import { createHash, createPublicKey, randomBytes, randomUUID, verify } from 'node:crypto';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.AUTH_BASE_URL || process.env.SETTINGS_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
base.hostname = 'localhost';
const security = new URL('/settings/security', base).href;
const login = new URL('/login?returnTo=security', base).href;
const submit = '[role="dialog"] button[type="submit"]';
const passkeySignIn = '[data-passkey-button]';
const list = '[aria-label="Saved passkeys"]';
const remove = list + ' [aria-label="Remove My laptop"]';
const fromURL = encoded => Buffer.from(encoded, 'base64url');
const digest = value => createHash('sha256').update(value).digest();

async function setup(t, { width = 360, verification = 'recent', google = false } = {}) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setViewport({ width, height: 850 });
  page.setDefaultTimeout(15000);
  const session = await page.createCDPSession();
  await session.send('WebAuthn.enable');
  await session.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2', transport: 'internal', hasResidentKey: true,
      hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true,
    },
  });
  const initialToken = 'passkey-test';
  await browser.setCookie({ name: 'idToken', value: initialToken, url: base.origin, httpOnly: true });
  const account = {
    accountType: google ? 'GOOGLE' : 'EMAIL', username: 'learner', firstName: 'Ada',
    lastName: 'Ray', role: 'USER', points: 12, profileImage: '/DefaultKana.png',
  };
  const state = { verification, token: initialToken, keys: [], calls: [], blocked: false, saved: [] };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  };
  const user = { id: randomBytes(32).toString('base64url'), name: 'learner', displayName: 'Learner' };
  const rp = { id: base.hostname, name: 'CTFGuide' };
  let challenge, challengeId, registration;
  await page.setRequestInterception(true);
  page.on('request', async request => {
    const { origin, pathname } = new URL(request.url());
    const method = request.method();
    const auth = request.headers().authorization;
    const json = (data, status = 200, extra = {}) => request.respond({
      status, headers: { ...headers, ...extra }, contentType: 'application/json', body: JSON.stringify(data),
    });
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (pathname === '/api/auth/session') {
      if (method === 'POST') {
        const body = JSON.parse(await request.fetchPostData());
        state.saved.push(body);
        state.token = body.token;
        return json({ ok: true }, 200, { 'Set-Cookie': 'idToken=' + body.token + '; Path=/; HttpOnly' });
      }
      return json({ token: state.token });
    }
    if (pathname.endsWith('/account')) return json(account);
    if (pathname.endsWith('/learning/access')) return json({ isPremium: false });
    if (pathname.endsWith('/account/notifications') || pathname.endsWith('/account/preferences')) return json([]);
    if (pathname.includes('/account/passkeys')) {
      const path = pathname.split('/account/passkeys')[1];
      if (path.startsWith('/login/')) assert.equal(auth, undefined);
      else assert.equal(auth, 'Bearer ' + state.token);
      const body = method === 'GET' ? null : JSON.parse(await request.fetchPostData());
      state.calls.push({ path, body, method });
      if (!path && method === 'GET') {
        if (state.blocked) return json({}, 503);
        return json({ passkeys: state.keys, verification: state.verification });
      }
      if ((path === '/register/options' || method === 'DELETE') &&
        state.verification === 'password' && body.password !== 'right-password') {
        return json({ verification: 'password', error: 'Check your current password.' }, 403);
      }
      if (path.endsWith('/options')) {
        challenge = randomBytes(32).toString('base64url');
        challengeId = randomUUID();
        const options = path.startsWith('/login/') ? {
          challenge, rpId: rp.id, userVerification: 'required',
        } : {
          challenge, rp, user, pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
          attestation: 'none',
        };
        return json({ options, challengeId });
      }
      if (path.endsWith('/verify')) {
        assert.equal(body.challengeId, challengeId);
        assert.equal(body.password, undefined);
        const { id, response } = body.response;
        const clientDataJSON = fromURL(response.clientDataJSON);
        const client = JSON.parse(clientDataJSON);
        assert.equal(client.origin, base.origin);
        assert.equal(client.challenge, challenge);
        if (path === '/register/verify') {
          assert.equal(client.type, 'webauthn.create');
          registration = { id, publicKey: fromURL(response.publicKey) };
          const passkey = { id: randomUUID(), name: body.name, createdAt: new Date(), lastUsedAt: null };
          state.keys = [passkey];
          return json({ success: true, passkey }, 201);
        }
        assert.equal(client.type, 'webauthn.get');
        assert.equal(id, registration.id);
        assert.equal(response.userHandle, user.id);
        const data = fromURL(response.authenticatorData);
        assert.deepEqual(data.subarray(0, 32), digest(rp.id));
        assert.equal(data[32] & 5, 5, 'The user must be present and verified');
        const key = createPublicKey({ key: registration.publicKey, format: 'der', type: 'spki' });
        assert(verify('sha256', Buffer.concat([data, digest(clientDataJSON)]), key, fromURL(response.signature)));
        state.keys[0].lastUsedAt = new Date();
        state.verification = 'recent';
        return json({ success: true, body: account, token: 'new-session' });
      }
      if (method === 'DELETE' && path === '/' + state.keys[0]?.id) {
        state.keys = [];
        return json({ success: true });
      }
      return json({}, 400);
    }
    if (origin === base.origin && method === 'GET') return request.continue();
    return request.abort();
  });
  return { page, state };
}

async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

for (const width of [360, 1440]) {
  test(`real WebAuthn registration, passwordless sign-in and removal at ${width}px`, async t => {
    const { page, state } = await setup(t, { width });
    await page.goto(security);
    await page.locator('#add-passkey').click();
    await page.type('#passkey-name', ' My laptop ');
    await checkWidth(page);
    if (width === 360) {
      // The 10-minute recent-auth window expired after opening the dialog.
      state.verification = 'password';
      await page.click(submit);
      await page.waitForSelector('#passkey-password');
      await page.type('#passkey-password', 'right-password');
    }
    await page.click(submit);
    await page.waitForSelector(remove);
    assert.equal(state.keys[0].name, 'My laptop');
    assert.match(await page.$eval(list, el => el.innerText), /Never used/);
    await checkWidth(page);
    state.token = '';
    await page.goto(login);
    await page.locator(passkeySignIn).click();
    await page.waitForSelector(remove);
    assert.equal(page.url(), security);
    assert.deepEqual(state.saved, [{ token: 'new-session' }]);
    assert.match(await page.$eval(list, el => el.innerText), /Last used/);
    assert.deepEqual(state.calls.find(call => call.path === '/login/options').body, {});
    await page.click(remove);
    await page.locator('[role="dialog"] button::-p-text(Cancel)').click();
    assert.equal(state.calls.filter(call => call.method === 'DELETE').length, 0);
    await page.click(remove);
    await page.locator(submit).click();
    await page.waitForSelector(list, { hidden: true });
    assert.equal(state.keys.length, 0);
    await checkWidth(page);
  });
}

test('Google reauthentication and unavailable browsers keep other sign-in options usable', async t => {
  const { page, state } = await setup(t, { google: true, verification: 'reauthenticate' });
  await page.goto(security);
  await page.waitForSelector('main a[href="/login?returnTo=security"]');
  assert.equal(await page.$('#add-passkey'), null);
  assert.equal(await page.$('#oldPassword'), null);
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'PublicKeyCredential', { value: undefined });
  });
  state.verification = 'recent';
  await page.reload();
  await page.waitForFunction(() => document.querySelector('main')?.innerText.includes('supports passkeys'));
  assert.equal(await page.$('#add-passkey'), null);
  await page.goto(login);
  await page.waitForSelector('#login-email');
  assert.equal(await page.$(passkeySignIn), null);
  assert.ok(await page.$('form button[type="submit"]:enabled'));
});

test('a canceled prompt never sends an assertion or saves a session', async t => {
  const { page, state } = await setup(t);
  await page.goto(login);
  await page.evaluate(() => {
    navigator.credentials.get = async () => { throw new DOMException('Canceled', 'NotAllowedError'); };
  });
  await page.locator(passkeySignIn).click();
  await page.waitForSelector('main [role="alert"]');
  assert.match(await page.$eval('main [role="alert"]', el => el.innerText), /canceled/i);
  assert.deepEqual(state.calls.map(call => call.path), ['/login/options']);
  assert.deepEqual(state.saved, []);
  assert.ok(await page.$('form button[type="submit"]:enabled'));
  assert.ok(await page.$(passkeySignIn + ':enabled'));
});
