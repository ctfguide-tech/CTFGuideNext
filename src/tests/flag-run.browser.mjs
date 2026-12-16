// Start a local Next server, then run node --test src/tests/flag-run.browser.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const board = {
  columns: 7,
  rows: 5,
  walls: [8, 10, 12, 22, 24, 26],
  flags: [2, 18, 30],
  red: 14,
  blue: 20,
  goal: 2,
  beats: 20,
  beatMs: 3000,
};
const button = (name) => '::-p-aria([role="button"][name="' + name + '"])';
const tile = (cell) => 'button[data-cell="' + cell + '"]';

async function openArena(t, search = '', guest = false) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport({ width: 1240, height: 860 });
  const actions = [];
  let match = null;
  let serial = 0;
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
    if (pathname === '/api/auth/session') {
      if (method === 'POST') guest = false;
      return json(guest ? {} : { token: 'local-test' });
    }
    if (pathname.endsWith('/account/login') && method === 'POST')
      return json({
        success: true,
        token: 'local-test',
        body: { username: 'runner', role: 'PRO' },
      });
    if (pathname.endsWith('/learning/preview')) return json({ paths: [] });
    if (
      origin === base.origin &&
      (req.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return req.continue();
    if (pathname.endsWith('/account') && guest) return json({}, 401);
    if (pathname.endsWith('/account'))
      return json({ username: 'runner', role: 'PRO' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (req.headers().authorization !== 'Bearer local-test')
      return json({}, 401);
    if (pathname.endsWith('/learning/catalog'))
      return json({ paths: [], isPremium: true, completed: [] });
    const route = pathname.match(
      /\/learning\/arena(?:\/(start|join|move|leave))?$/,
    );
    if (!route) return req.abort();
    const now = Date.now();
    const reply = (status) => json({ now, board, match }, status);
    if (method === 'GET' && !route[1]) return reply(200);
    if (method !== 'POST') return json({}, 405);
    const action = route[1];
    const body = JSON.parse(await req.fetchPostData());
    actions.push({ action, body });
    if (action === 'start' || action === 'join') {
      const joining = action === 'join';
      const waiting = !joining && body.mode === 'duel';
      match = {
        id: joining ? body.id : String(++serial).padStart(24, '0'),
        mode: joining ? 'duel' : body.mode,
        phase: waiting ? 'waiting' : 'playing',
        side: joining ? 'blue' : 'red',
        turn: 0,
        red: board.red,
        blue: board.blue,
        taken: [],
        ...(waiting
          ? { inviteUntil: now + 300000 }
          : {
              nextAt: now + board.beatMs,
              endsAt: now + board.beats * board.beatMs,
              choice: null,
              options: joining ? [19, 13, 27] : [15, 7, 21],
            }),
      };
      return reply(201);
    }
    if (action === 'move') match.choice = body.cell;
    if (action === 'leave') match = null;
    return reply(200);
  });
  await page.goto(new URL('/learn/arena' + search, base).href);
  async function click(name) {
    // Catalog access and the initial arena snapshot load separately.
    await page.locator(button(name)).click();
  }
  async function choose(cell, key) {
    await page.waitForSelector(tile(cell), { visible: true });
    const sent = page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname.endsWith('/learning/arena/move') &&
        r.request().method() === 'POST',
    );
    if (key) await page.keyboard.press(key);
    else await page.click(tile(cell));
    await sent;
    await page.waitForSelector(tile(cell) + '[aria-pressed="true"]');
  }
  async function finish(reason) {
    // Advance the server snapshot only. The real client must poll, show the
    // authoritative result and disable moves before a new match can start.
    const won = reason === 'flags';
    const now = Date.now();
    match = {
      id: match.id,
      side: match.side,
      mode: match.mode,
      phase: 'ended',
      turn: 12,
      endsAt: now + 24000,
      red: won ? 30 : 15,
      blue: 15,
      taken: won ? [2, 30] : [],
      result: { reason, at: now, winner: won ? 'red' : 'blue' },
    };
    await page.waitForFunction(
      (text) => document.body.innerText.includes(text),
      {},
      won ? 'Flags secured!' : 'You got caught!',
    );
    assert.equal(await page.$('[data-cell]'), null);
    assert.match(await page.evaluate(() => document.body.innerText), /0:24/);
  }
  return { page, actions, click, choose, finish, current: () => match };
}

test('solo moves, capture, replay and a two-flag victory follow the server board', async (t) => {
  const { page, actions, click, choose, finish, current } = await openArena(t);
  await click('Play solo');
  await page.waitForSelector(tile(15), { visible: true });
  const first = current().id;
  assert.equal(await page.$(tile(13)), null);
  await page.keyboard.press('ArrowLeft'); // no wrapping from A3 to G2
  await choose(15);
  assert.deepEqual(actions, [
    { action: 'start', body: { mode: 'solo' } },
    { action: 'move', body: { id: first, turn: 0, cell: 15 } },
  ]);
  await finish('caught');
  await click('Play again');
  await page.waitForSelector(tile(7), { visible: true });
  assert.notEqual(current().id, first);
  assert.deepEqual(actions.at(-1), { action: 'start', body: { mode: 'solo' } });
  assert.ok(
    !(await page.$eval('body', (e) => e.innerText)).includes('You got caught!'),
  );
  await choose(7, 'ArrowUp');
  assert.deepEqual(actions.at(-1), {
    action: 'move',
    body: { id: current().id, turn: 0, cell: 7 },
  });
  await finish('flags');
});

test('an invite requires consent to join, then exposes only Blue moves', async (t) => {
  const id = 'ABcDEfgH12345JKLmnoPQ_9Z';
  const { page, actions, click, choose } = await openArena(t, '?invite=' + id);
  await page.waitForSelector(button('Join as Blue'), { visible: true });
  assert.deepEqual(actions, []);
  await click('Join as Blue');
  await choose(19, 'ArrowLeft');
  assert.equal(await page.$(tile(15)), null);
  assert.deepEqual(actions, [
    { action: 'join', body: { id } },
    { action: 'move', body: { id, turn: 0, cell: 19 } },
  ]);
});

test('signing in returns a guest to the private invitation without auto-joining', async (t) => {
  const id = 'ABcDEfgH12345JKLmnoPQ_9Z';
  const { page, actions } = await openArena(t, '?invite=' + id, true);
  await page.locator('a[href="/login?arena=1&invite=' + id + '"]').click();
  await page.waitForSelector('a[href="/register?arena=1&invite=' + id + '"]');
  await page.type('input[type=email]', 'guest@example.test');
  await page.type('input[type=password]', 'test-only-password');
  await page.click('button[type=submit]');
  await page.waitForSelector(button('Join as Blue'), { visible: true });
  assert.equal(new URL(page.url()).searchParams.get('invite'), id);
  assert.deepEqual(actions, []);
});

test('a mobile host can share an invite and cancel before Blue joins', async (t) => {
  const { page, actions, click, current } = await openArena(t);
  await page.setViewport({ width: 390, height: 844 });
  await click('Invite a friend');
  const field = await page.waitForSelector(
    'input[aria-label="Match invite link"]',
    {
      visible: true,
    },
  );
  const { id } = current();
  assert.equal(
    await field.evaluate((input) => input.value),
    new URL('/learn/arena?invite=' + id, base).href,
  );
  assert.equal(await page.$('[data-cell]'), null);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await click('Cancel');
  await page.waitForSelector(button('Play solo'), { visible: true });
  assert.deepEqual(actions, [
    { action: 'start', body: { mode: 'duel' } },
    { action: 'leave', body: { id } },
  ]);
});
