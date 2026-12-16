// Run with a local Next server and SETTINGS_BASE_URL=http://localhost:3000.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(
  process.env.SETTINGS_BASE_URL ||
    process.env.LEARN_BASE_URL ||
    'http://localhost:3000',
);
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const billing = new URL('/settings/billing?lesson=live-containment', base);
const trial = 'main button:enabled::-p-text(Start 2-day free trial)';
const checkoutPath = '/payments/stripe/create-checkout-session';
const sessionId = 'cs_test_abcd1234';
const monthly = /\$5(?:\.00)?\s*(?:USD\s*)?(?:\/|per)?\s*month/i;
const yearly = /\$55(?:\.00)?\s*(?:USD\s*)?(?:\/|per)?\s*year/i;

async function openBilling(
  t,
  {
    eligible = true,
    malicious = false,
    paidOnly = false,
    width = 360,
    checkoutReturn = false,
  } = {},
) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport({ width, height: 800 });
  await page.browserContext().setCookie({
    name: 'idToken',
    value: 'trial-test',
    domain: base.hostname,
    path: '/',
    httpOnly: true,
  });
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };
  const checkouts = [];
  const navigations = [];
  const confirmations = [];
  const cancellations = [];
  const subscription = {
    status: 'trialing',
    plan: 'PRO_MONTHLY',
    endsAt: new Date(Date.now() + 2 * 86400000).toISOString(),
    cancelAtPeriodEnd: false,
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const { origin, pathname } = new URL(req.url());
    const method = req.method();
    const json = (body, status = 200) =>
      req.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    if (method === 'OPTIONS') return req.respond({ status: 204, headers });
    if (req.isNavigationRequest() && origin !== base.origin) {
      navigations.push(req.url());
      return req.abort();
    }
    if (pathname === '/api/auth/session') return json({ token: 'trial-test' });
    if (
      method === 'GET' &&
      origin === base.origin &&
      (req.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return req.continue();
    if (pathname.endsWith('/account'))
      return json({
        username: 'learner',
        accountType: 'EMAIL',
        role: 'USER',
        points: 12,
        profileImage: '/DefaultKana.png',
      });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/account/preferences')) return json([]);
    if (req.headers().authorization !== 'Bearer trial-test')
      return json({}, 401);
    if (
      checkoutReturn &&
      method === 'POST' &&
      pathname.endsWith('/payments/stripe/confirm')
    ) {
      confirmations.push(JSON.parse(await req.fetchPostData()));
      return json({ success: true });
    }
    const active = confirmations.length > 0;
    if (method === 'GET' && pathname.endsWith('/learning/access'))
      return json({
        isPremium: active,
        trialEligible: eligible && !active,
        premiumUntil: active ? subscription.endsAt : null,
      });
    if (method === 'GET' && pathname.endsWith('/payments/stripe/subscription'))
      return json({ subscription: active ? subscription : null });
    if (
      active &&
      method === 'POST' &&
      pathname.endsWith('/payments/stripe/cancel-trial')
    ) {
      cancellations.push(JSON.parse(await req.fetchPostData()));
      subscription.cancelAtPeriodEnd = true;
      return json({ subscription });
    }
    if (method === 'POST' && pathname.endsWith(checkoutPath)) {
      checkouts.push(JSON.parse(await req.fetchPostData()));
      if (paidOnly)
        return json({ success: true, url: 'https://checkout.stripe.com/c/pay/paid' });
      if (malicious)
        return json({
          success: true,
          trialDays: 2,
          url: 'https://checkout.stripe.com.example.invalid/pay',
        });
      return json(
        {
          code: 'TRIAL_UNAVAILABLE',
          error: 'Your free trial is no longer available.',
        },
        409,
      );
    }
    return req.abort();
  });
  const destination = new URL(billing);
  if (checkoutReturn)
    destination.search = `?payment=true&session_id=${sessionId}`;
  await page.goto(destination.href);
  if (!checkoutReturn)
    await page.waitForSelector(
      'main a[href="/learn/lessons/live-containment"]',
    );
  return { page, checkouts, navigations, confirmations, cancellations };
}

async function verifyLayout(page) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  assert.ok(
    await page.$eval(
      'main',
      (main) =>
        main.scrollWidth <= main.clientWidth &&
        document.documentElement.scrollWidth <= innerWidth,
    ),
    'The billing page overflows the viewport',
  );
}

for (const plan of ['PRO_MONTHLY', 'PRO_YEARLY']) {
  test(`${plan} trial discloses billing and never silently falls back to paid checkout`, async (t) => {
    const { page, checkouts, navigations } = await openBilling(t);
    await page.waitForSelector(trial, { visible: true });
    const copy = () => page.$eval('main', (main) => main.innerText);
    const text = await copy();
    assert.match(text, /exclusive (?:desktop )?labs/i);
    assert.match(text, /(?:3|three) (?:simultaneous |concurrent )?terminal/i);
    assert.match(
      text,
      /card (?:is )?required|requires? (?:a )?(?:credit )?card/i,
    );
    assert.match(text, /cancel/i);
    assert.match(text, monthly);
    if (plan === 'PRO_YEARLY') {
      await page.locator('main button::-p-text(Yearly)').click();
      assert.match(await copy(), yearly);
    }
    await verifyLayout(page);
    assert.deepEqual(checkouts, []);
    await page.locator(trial).click();
    await page.waitForSelector('main [role="alert"]', { visible: true });
    assert.match(
      await copy(),
      /trial (?:is )?no longer available|trial.*(?:used|unavailable)/i,
    );
    await verifyLayout(page);
    assert.deepEqual(checkouts, [
      {
        subType: plan,
        trial: true,
        quantity: 1,
        operation: 'subscription',
        data: {},
      },
    ]);
    assert.deepEqual(navigations, []);
    assert.equal(page.url(), billing.href);
  });
}

test('a paid session from an older server cannot replace the requested trial', async (t) => {
  const { page, navigations } = await openBilling(t, { paidOnly: true });
  await page.locator(trial).click();
  await page.waitForSelector('main [role="alert"]', { visible: true });
  assert.deepEqual(navigations, []);
  assert.equal(page.url(), billing.href);
});

test('a lookalike Stripe checkout host is rejected before navigation', async (t) => {
  const { page, checkouts, navigations } = await openBilling(t, {
    malicious: true,
    width: 1280,
  });
  await page.locator(trial).click();
  await page.waitForSelector('main [role="alert"]', { visible: true });
  assert.equal(checkouts.length, 1);
  assert.equal(checkouts[0].trial, true);
  assert.deepEqual(navigations, []);
  assert.equal(page.url(), billing.href);
  assert.equal(
    await page.evaluate(() =>
      sessionStorage.getItem('ctfguide.checkout.lesson'),
    ),
    null,
  );
});

test('a returning subscriber sees paid options without a free trial', async (t) => {
  const { page, checkouts } = await openBilling(t, { eligible: false });
  await page.waitForFunction(() =>
    [...document.querySelectorAll('main button:enabled')].some(
      (button) =>
        button.offsetWidth &&
        /Upgrade to Pro|Subscribe/i.test(button.innerText),
    ),
  );
  const text = await page.$eval('main', (main) => main.innerText);
  assert.doesNotMatch(text, /free trial|try pro free|free for (?:2|two) days/i);
  assert.match(text, monthly);
  assert.deepEqual(checkouts, []);
  await verifyLayout(page);
});

test('a confirmed trial can be canceled without losing the rest of the trial', async (t) => {
  const { page, confirmations, cancellations, checkouts, navigations } =
    await openBilling(t, { checkoutReturn: true });
  await page.waitForFunction(() =>
    /welcome to|trial is active|premium is active/i.test(
      document.querySelector('[role="dialog"]')?.innerText || '',
    ),
  );
  assert.deepEqual(confirmations, [{ sessionId }]);
  await page.locator('[role="dialog"] button::-p-text(Close)').click();
  await page.waitForSelector('[role="dialog"]', { hidden: true });
  await page.locator('main button:enabled::-p-text(Cancel trial)').click();
  const confirm = 'button:enabled::-p-text(Confirm cancellation)';
  await page.waitForSelector(confirm, { visible: true });
  assert.deepEqual(cancellations, []);
  await page.locator(confirm).click();
  await page.waitForFunction(() =>
    document.querySelector('main')?.innerText.includes('You won’t be charged.'),
  );
  assert.deepEqual(cancellations, [{ confirm: true }]);
  assert.equal(await page.$(trial), null);
  assert.deepEqual(checkouts, []);
  assert.deepEqual(navigations, []);
  await verifyLayout(page);
});
