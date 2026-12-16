// Run against local Next. Keep both viewers real and mock the gateway and its sockets.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

const summary = { id: 'first', title: 'Read the results', minutes: 4 };
const unit = {
  id: 'intro',
  title: 'First steps',
  description: 'Practice',
  premium: false,
  lessons: [summary],
};
const lesson = {
  ...summary,
  intro: 'Review the scoreboard.',
  example: 'Winners',
  check: { question: 'What kind of file?', options: ['CSV', 'ZIP'] },
  terminal: {
    workspaceId: 'learn-intro',
    workspaceTitle: 'Learn · First steps',
    goal: 'Find the winning team.',
    files: ['results.csv'],
    steps: [{ command: 'cat results.csv', note: 'Read the results.' }],
    verify: 'Which team won?',
    desktop: {
      workspaceId: 'learn-desktop-first',
      tool: 'calc',
      files: ['results.csv'],
    },
  },
};

function mockSockets() {
  window.desktopKeys = [];
  window.WebSocket = new Proxy(window.WebSocket, {
    construct(Target, args) {
      const url = new URL(args[0]);
      if (url.hostname !== 'terminal.test') return new Target(...args);
      const desktop = url.pathname === '/ws/sessions/desktop';
      const socket = {
        readyState: Target.CONNECTING,
        binaryType: 'blob',
        protocol: '',
        onerror: null,
        onopen: null,
        onmessage: null,
        send(bytes) {
          // RFB KeyEvent: message type, down flag, padding, 32-bit keysym.
          if (desktop && bytes[0] === 4 && bytes.length === 8)
            window.desktopKeys.push([
              bytes[1],
              new DataView(bytes.buffer, bytes.byteOffset).getUint32(4),
            ]);
        },
        close() {
          this.readyState = Target.CLOSED;
          queueMicrotask(() => this.onclose?.({ code: 1000, wasClean: true }));
        },
      };
      queueMicrotask(() => {
        if (socket.readyState === Target.CLOSED) return;
        socket.readyState = Target.OPEN;
        socket.onopen?.();
        if (!desktop) return;
        // RFB 3.8, no authentication, success, 1024×768 true-color framebuffer.
        const send = (bytes) =>
          socket.onmessage({ data: new Uint8Array(bytes).buffer });
        send(new TextEncoder().encode('RFB 003.008\n'));
        send([1, 1]);
        send([0, 0, 0, 0]);
        send([
          4, 0, 3, 0, 32, 24, 0, 1, 0, 255, 0, 255, 0, 255, 16, 8, 0, 0, 0, 0,
          0, 0, 0, 0,
        ]);
      });
      return socket;
    },
  });
}

test('a free lesson keeps its module shell separate from the Pro lesson desktop', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  await page.setViewport({ width: 1280, height: 800 });
  await page.evaluateOnNewDocument(mockSockets);
  let premium = false;
  const sessions = [];
  const actions = [];
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  };
  const ticket = (session) => ({
    ...session,
    wsUrl:
      'ws://terminal.test/ws/sessions/' +
      session.sessionId +
      '?ticket=' +
      actions.length,
  });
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
    if (pathname === '/api/auth/session') return json({ token: 'local-test' });
    if (
      origin === base.origin &&
      (req.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return req.continue();
    if (pathname.endsWith('/account'))
      return json({ username: 'learner', role: 'USER' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (req.headers().authorization !== 'Bearer local-test')
      return json({}, 401);
    if (pathname.endsWith('/learning/catalog'))
      return json({
        paths: [{ id: 'foundations', title: 'Practice', modules: [unit] }],
        isPremium: premium,
        completed: [],
      });
    if (pathname.endsWith('/learning/lessons/first')) return json({ lesson });
    if (!pathname.includes('/api/v1/sessions')) return req.abort();
    if (method === 'GET' && pathname.endsWith('/sessions'))
      return json({ sessions, limit: premium ? 3 : 1, multiSession: premium });
    if (method === 'POST' && pathname.endsWith('/sessions')) {
      const body = JSON.parse(await req.fetchPostData());
      actions.push(body);
      const desktop = body.challengeId === 'learn-desktop-first';
      if (desktop && !premium) return json({}, 403);
      const session = {
        sessionId: desktop ? 'desktop' : 'shell',
        ...(desktop && { desktop: true }),
        challengeId: body.challengeId,
        challengeTitle: desktop
          ? 'Desktop · Read the results'
          : lesson.terminal.workspaceTitle,
        minutesRemaining: 60,
      };
      sessions.push(session);
      return json(ticket(session), 201);
    }
    actions.push(method + ' ' + pathname);
    const session = sessions.find((item) =>
      pathname.endsWith('/sessions/' + item.sessionId),
    );
    return method === 'GET' && session ? json(ticket(session)) : json({}, 404);
  });

  const button = (name) => '::-p-aria([role="button"][name="' + name + '"])';
  const close = async () => {
    await page.click('button[aria-label="Back to lesson"]');
    await page.waitForSelector('[role="dialog"]', { hidden: true });
  };
  const paste = 'button[aria-label="Paste command 1"]:enabled';
  const inDesktop = 'button[title="Open a terminal on this desktop"]:enabled';
  await page.goto(new URL('/learn/lessons/first', base).href);
  const upgrade = 'a[aria-label="Unlock desktop with Pro"]';
  await page.waitForSelector(upgrade, { visible: true });
  assert.equal(
    await page.$eval(upgrade, (a) => a.getAttribute('href')),
    '/settings/billing?lesson=first',
  );
  assert.equal(await page.$(button('Open desktop')), null);
  assert.deepEqual(actions, []);
  await page.click(button('Open terminal'));
  await page.waitForSelector(paste, { visible: true });
  await close();

  premium = true;
  await page.reload();
  await page.waitForSelector(button('Open desktop'));
  assert.equal(await page.$(upgrade), null);
  assert.deepEqual(actions, [{ challengeId: 'learn-intro' }]);
  await page.click(button('Open desktop'));
  await page.waitForSelector(inDesktop, { visible: true });
  await page.waitForSelector(
    '[aria-label="Interactive Linux desktop"] canvas',
    { visible: true },
  );
  const guide = await page.$eval('#lab-guide', (el) => el.innerText);
  assert.match(guide, /LibreOffice Calc/);
  assert.match(guide, /results\.csv/);
  assert.equal(
    await page.$('[role="dialog"] .xterm, [aria-label="Paste command 1"]'),
    null,
  );
  await page.click(inDesktop);
  assert.deepEqual(await page.evaluate(() => window.desktopKeys), [
    [1, 0xffe3],
    [1, 0xffe9],
    [1, 0x74],
    [0, 0x74],
    [0, 0xffe9],
    [0, 0xffe3],
  ]);
  await close();

  // Reopening an existing workspace should obtain its own fresh socket ticket.
  await page.click(button('Open desktop'));
  await page.waitForSelector(inDesktop, { visible: true });
  await close();
  await page.click(button('Open terminal'));
  await page.waitForSelector(paste, { visible: true });
  assert.equal(await page.$('[aria-label="Interactive Linux desktop"]'), null);
  assert.deepEqual(actions, [
    { challengeId: 'learn-intro' },
    { challengeId: 'learn-desktop-first' },
    'GET /api/v1/sessions/desktop',
    'GET /api/v1/sessions/shell',
  ]);
});
