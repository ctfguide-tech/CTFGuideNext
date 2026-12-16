// With Next.js running, run SETTINGS_BASE_URL=http://localhost:3000 node src/tests/settings.browser.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const base = new URL(process.env.SETTINGS_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

async function mockSettings(page) {
  const account = {
    username: 'learner', email: 'learner@example.invalid', accountType: 'EMAIL',
    firstName: 'Ada', lastName: 'Ray', location: null, githubUrl: 'learner',
    role: 'USER', points: 42, profileImage: '/DefaultKana.png', bio: '',
  };
  // The API does not guarantee row order.
  const preferences = [
    { preference: 'CHALLENGE_VERIFY', value: false },
    { preference: 'FRIEND_ACCEPT', value: true },
  ];
  const writes = { profile: [], preferences: [], password: [], images: [] };
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  };
  await page.browserContext().setCookie({
    name: 'idToken', value: 'test-only', domain: base.hostname, path: '/', httpOnly: true,
  });
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const { origin, pathname } = new URL(request.url());
    const method = request.method();
    const json = (body, status = 200) =>
      request.respond({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (method === 'GET') {
      if (pathname === '/api/auth/session') return json({ token: 'test-only' });
      if (pathname.endsWith('/account')) return json(account);
      if (pathname.endsWith('/account/passkeys')) return json({ passkeys: [], verification: 'recent' });
      if (pathname.endsWith('/account/preferences')) return json(preferences);
      if (pathname.endsWith('/account/notifications')) return json([]);
      if (pathname.endsWith('/users/learner/pfp')) return json(account.profileImage);
      if (origin === base.origin) return request.continue();
    }
    if (method === 'PUT' && pathname.endsWith('/account')) {
      writes.profile.push(JSON.parse(await request.fetchPostData()));
      if (writes.profile.length === 1) return json({ error: 'Unable to update' }, 500);
      return json({ success: true });
    }
    if (method === 'PUT' && pathname.endsWith('/account/preferences')) {
      const data = JSON.parse(await request.fetchPostData());
      writes.preferences.push(data);
      return json(preferences.map(({ preference }) => ({ preference, value: data[preference] })));
    }
    if (method === 'POST' && /\/users\/learner\/update(Pfp|Banner)$/.test(pathname)) {
      writes.images.push(pathname.split('/').at(-1));
      if (writes.images.length === 1) return json({ error: 'Upload failed' }, 500);
      return json({ success: 'Image uploaded', imageUrl: '/FancyKana.png' });
    }
    if (method === 'POST' && pathname.endsWith('/account/change-password')) {
      writes.password.push(JSON.parse(await request.fetchPostData()));
      if (writes.password.length === 1) return json({ success: false, message: 'Invalid Credentials' }, 401);
      return json({ success: true });
    }
    return request.abort();
  });
  return { account, writes };
}

async function checkLayout(page, path) {
  assert.equal(new URL(page.url()).pathname, path);
  const active = 'nav[aria-label="Settings"] a[aria-current="page"]';
  assert.equal(await page.$eval(active, (link) => link.pathname), path);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  assert.ok(await page.$eval('main', (main) =>
    main.scrollWidth <= main.clientWidth && document.documentElement.scrollWidth <= innerWidth
  ), `${path} overflows the viewport`);
}

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`edit profile, preferences and password at ${viewport.width}px`, async (t) => {
    const browser = await puppeteer.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setViewport(viewport);
    const { account, writes } = await mockSettings(page);
    const value = (selector) => page.$eval(selector, (field) => field.value);
    const navigate = (path) => page.click(`nav[aria-label="Settings"] a[href="${path}"]`);
    const waitForError = () => page.waitForSelector('main [role="alert"]', { visible: true });
    const waitForSave = () => page.waitForFunction(() =>
      [...document.querySelectorAll('main [role="status"]')].some((el) => /saved/i.test(el.innerText))
    );

    await page.goto(new URL('/settings', base).href);
    await page.waitForSelector('#first-name', { visible: true });
    await checkLayout(page, '/settings');
    assert.equal(await value('#first-name'), account.firstName);
    assert.equal(await value('#last-name'), account.lastName);
    assert.equal(await value('#country'), '');
    assert.equal(await value('#url'), account.githubUrl);
    assert.ok(await page.$('#save:disabled'));
    await page.type('#first-name', 'na');
    await navigate('/settings/security');
    await page.waitForSelector('[role="dialog"]', { visible: true });
    await page.click('button::-p-text(Keep editing)');
    assert.equal(await value('#first-name'), 'Adana');
    await page.click('#discard');
    assert.equal(await value('#first-name'), account.firstName);
    assert.equal(writes.profile.length, 0);

    const bio = '**Learning**';
    await page.type('#bio', bio);
    await page.click('button[aria-label="Preview bio"]');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('main strong')].some((el) => el.innerText === 'Learning')
    );
    await page.click('button[aria-label="Edit bio"]');
    await page.click('button[aria-label="Change profile picture"]');
    await page.waitForSelector('[role="dialog"]', { visible: true });
    await page.keyboard.press('Escape');
    await page.waitForSelector('[role="dialog"]', { hidden: true });
    await page.click('#save');
    await waitForError();
    assert.equal(await value('#bio'), bio);
    await page.click('#save');
    await waitForSave();
    assert.ok(await page.$('#save:disabled'));
    const profile = { firstName: 'Ada', lastName: 'Ray', location: '', githubUrl: 'learner', bio };
    assert.deepEqual(writes.profile, [profile, profile]);

    await navigate('/settings/preferences');
    await page.waitForSelector('#friend-notif:enabled');
    await checkLayout(page, '/settings/preferences');
    assert.ok(await page.$('#friend-notif:checked'));
    assert.ok(await page.$('#challenge-notif:not(:checked)'));
    await page.focus('#challenge-notif');
    await page.keyboard.press('Space');
    await page.click('#savePreferences');
    await waitForSave();
    assert.deepEqual(writes.preferences, [{ FRIEND_ACCEPT: true, CHALLENGE_VERIFY: true }]);

    await navigate('/settings/security');
    await page.waitForSelector('#oldPassword:enabled', { visible: true });
    await checkLayout(page, '/settings/security');
    const password = 'TestOnly42!';
    await page.type('#oldPassword', 'Wrong01!');
    await page.type('#password', password);
    await page.type('#confirm-password', password);
    await page.click('#saveSecurity');
    await waitForError();
    assert.equal(new URL(page.url()).pathname, '/settings/security');
    assert.equal(await value('#password'), password);
    await page.$eval('#oldPassword', (field) => field.select());
    await page.keyboard.type('Right01!');
    await page.click('#saveSecurity');
    await page.waitForFunction(() => document.querySelector('#password')?.value === '');
    assert.equal(await value('#oldPassword'), '');
    assert.equal(await value('#confirm-password'), '');
    assert.deepEqual(writes.password, [
      { oldPassword: 'Wrong01!', password }, { oldPassword: 'Right01!', password },
    ]);

    await navigate('/settings/billing');
    await page.waitForSelector('main button::-p-text(Upgrade to Pro)');
    await checkLayout(page, '/settings/billing');
    assert.equal(await page.$('main a[href*="billing.stripe.com"]'), null);

    account.accountType = 'GOOGLE';
    await page.goto(new URL('/settings/security', base).href);
    await page.waitForFunction(() => document.querySelector('main')?.innerText.includes('Google'));
    assert.equal(await page.$('#oldPassword'), null);
    await checkLayout(page, '/settings/security');
  });
}

test('image uploads, role-specific actions and legacy settings links', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setViewport({ width: 320, height: 720 });
  const { account, writes } = await mockSettings(page);
  const open = (path) => page.goto(new URL(path, base).href);
  const image = fileURLToPath(new URL('../../public/FancyKana.png', import.meta.url));
  const chooseImage = async (id) => {
    const input = await page.waitForSelector(id);
    await input.uploadFile(image);
    await page.waitForSelector('[role="dialog"] button:enabled::-p-text(Save image)');
    await page.click('[role="dialog"] button::-p-text(Save image)');
  };

  await open('/settings/general');
  await page.waitForSelector('#first-name');
  await page.click('main button::-p-text(Edit banner)');
  await page.waitForSelector('[role="dialog"] a[href="/settings/billing"]');
  assert.equal(await page.$('#bannerImageInput'), null);
  await page.keyboard.press('Escape');

  await page.type('#bio', 'Draft');
  await page.click('button[aria-label="Change profile picture"]');
  await chooseImage('#profileImageInput');
  await page.waitForSelector('[role="dialog"] [role="alert"]');
  await page.click('[role="dialog"] button::-p-text(Save image)');
  await page.waitForSelector('main button img[src$="/FancyKana.png"]');
  assert.equal(await page.$eval('#bio', (input) => input.value), 'Draft');
  assert.deepEqual(writes.images, ['updatePfp', 'updatePfp']);
  await page.click('#discard');

  account.role = 'PRO';
  await open('/settings');
  await page.waitForSelector('#first-name');
  await checkLayout(page, '/settings');
  await page.click('main button::-p-text(Edit banner)');
  await chooseImage('#bannerImageInput');
  await page.waitForSelector('main section img[src$="/FancyKana.png"]');
  assert.equal(writes.images.at(-1), 'updateBanner');
  await open('/settings/billing?payment=true');
  await page.waitForSelector('main a[href*="billing.stripe.com"]');
  await page.waitForSelector('[role="dialog"] button');
  await page.click('[role="dialog"] button');
  await page.waitForFunction(() => !location.search && !document.querySelector('[role="dialog"]'));
  await checkLayout(page, '/settings/billing');

  await open('/settings?loc=preferences');
  await page.waitForSelector('#friend-notif');
  await checkLayout(page, '/settings/preferences');
});

test('unavailable account data never exposes an empty editable form', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const { account } = await mockSettings(page);
  account.username = null;
  for (const route of ['/settings/security', '/settings/billing', '/settings']) {
    await page.goto(new URL(route, base).href);
    await page.waitForSelector('main [role="alert"]');
    assert.equal(await page.$('main input'), null);
  }
  account.username = 'learner';
  await page.click('main button::-p-text(Try again)');
  await page.waitForSelector('#first-name');
  assert.equal(await page.$eval('#first-name', (field) => field.value), 'Ada');
});
