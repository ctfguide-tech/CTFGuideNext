// Run with a local Next server. Keep the lesson form and noVNC client real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

const summary = {
  id: 'wireshark-dns',
  title: 'Read a DNS reply',
  minutes: 6,
  desktopOnly: true,
};
const unit = {
  id: 'wireshark',
  title: 'Wireshark',
  description: 'Practice reading a saved capture.',
  premium: true,
  lessons: [summary],
};
const desktop = {
  workspaceId: 'learn-desktop-wireshark-dns',
  tool: 'wireshark',
  files: ['helpdesk.pcap'],
  steps: [
    {
      title: 'Show DNS replies',
      filter: 'dns.qry.name == "helpdesk.test" && dns.flags.response == 1',
      note: 'Apply the display filter to the saved capture.',
    },
    {
      title: 'Read the answer',
      note: 'Expand Answers in the packet details.',
    },
  ],
};
const lesson = {
  ...summary,
  intro: 'Review the helpdesk capture.',
  example: 'Read a DNS response.',
  check: { question: 'What is in the file?', options: ['Images', 'Packets'] },
  terminal: {
    goal: 'Identify the address returned for helpdesk.test.',
    files: desktop.files,
    steps: [],
    verify: 'Which IPv4 address was returned?',
    desktop,
  },
};

function mockDesktop() {
  window.keyDowns = [];
  window.WebSocket = new Proxy(window.WebSocket, {
    construct(Target, args) {
      const url = new URL(args[0]);
      if (url.hostname !== 'terminal.test') return new Target(...args);
      const socket = {
        readyState: Target.CONNECTING,
        binaryType: 'blob',
        protocol: '',
        onerror: null,
        onopen: null,
        onmessage: null,
        send(bytes) {
          // RFB KeyEvent, pressed. Ignore key-up and framebuffer messages.
          if (bytes.length === 8 && bytes[0] === 4 && bytes[1] === 1)
            window.keyDowns.push(
              new DataView(bytes.buffer, bytes.byteOffset).getUint32(4),
            );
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
        // RFB 3.8 handshake, no authentication, 1024×768 true-color framebuffer.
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

test('Premium Wireshark opens the lesson capture and checks a finding without a shell', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  await page.setViewport({ width: 1280, height: 800 });
  await page.evaluateOnNewDocument(mockDesktop);

  const sessions = [];
  const launches = [];
  const checks = [];
  const quizzes = [];
  const headers = {
    'Access-Control-Allow-Origin': base.origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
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
    if (pathname === '/api/auth/session') return json({ token: 'local-test' });
    if (
      origin === base.origin &&
      (req.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return req.continue();
    if (pathname.endsWith('/account'))
      return json({ username: 'learner', role: 'PRO' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (req.headers().authorization !== 'Bearer local-test')
      return json({}, 401);
    if (pathname.endsWith('/learning/catalog'))
      return json({
        paths: [{ id: 'analysis', title: 'Practice', modules: [unit] }],
        isPremium: true,
        completed: [],
      });
    const endpoint = '/learning/lessons/' + lesson.id;
    if (pathname.endsWith(endpoint)) return json({ lesson });
    if (method === 'POST' && pathname.endsWith(endpoint + '/terminal-check')) {
      const body = JSON.parse(await req.fetchPostData());
      checks.push(body);
      const correct = body.answer === '192.0.2.42';
      return json({
        correct,
        explanation: correct ? 'The reply confirms it.' : 'Review Answers.',
      });
    }
    if (method === 'POST' && pathname.endsWith(endpoint + '/check')) {
      const body = JSON.parse(await req.fetchPostData());
      quizzes.push(body);
      return json({
        correct: body.answer === 1 && body.finding === '192.0.2.42',
        explanation: 'The saved file contains packets.',
      });
    }
    if (!pathname.endsWith('/api/v1/sessions')) return req.abort();
    if (method === 'GET')
      return json({ sessions, limit: 3, multiSession: true });
    if (method !== 'POST') return json({}, 405);
    const body = JSON.parse(await req.fetchPostData());
    launches.push(body);
    if (body.challengeId !== desktop.workspaceId) return json({}, 403);
    const session = {
      sessionId: 'desktop',
      desktop: true,
      challengeId: body.challengeId,
      challengeTitle: 'Desktop · ' + lesson.title,
      minutesRemaining: 60,
    };
    sessions.push(session);
    return json(
      { ...session, wsUrl: 'ws://terminal.test/ws/sessions/desktop?ticket=1' },
      201,
    );
  });

  const button = (name) => '::-p-aria([role="button"][name="' + name + '"])';
  await page.goto(new URL('/learn/lessons/' + lesson.id, base).href);
  await page.waitForSelector(button('Open Wireshark'), { visible: true });
  assert.ok(await page.$('::-p-aria([role="heading"][name="Wireshark lab"])'));
  assert.equal(await page.$(button('Open terminal')), null);
  assert.equal(await page.$('main input[name="answer"]'), null);
  assert.deepEqual(launches, []);
  await page.click(button('Open Wireshark'));
  await page.waitForSelector(
    '[aria-label="Interactive Linux desktop"] canvas',
    {
      visible: true,
    },
  );
  await page.waitForFunction(() =>
    document.querySelector('[role="dialog"]')?.innerText.includes('Connected'),
  );
  assert.equal(await page.$('[role="dialog"] .xterm'), null);
  const guide = await page.$eval('#lab-guide', (el) => el.innerText);
  assert.match(guide, /helpdesk\.pcap/);
  assert.match(guide, /display filters/i);
  for (const { title, filter, note } of desktop.steps) {
    assert.ok(guide.includes(title), title);
    if (filter) assert.ok(guide.includes(filter), filter);
    assert.ok(guide.includes(note), note);
  }
  assert.ok(guide.includes(lesson.terminal.verify));
  const fill = 'button[aria-label="Fill filter for step 1"]:enabled';
  await page.waitForSelector(fill, { visible: true });
  await page.click(fill);
  await page.waitForFunction(() => window.keyDowns.length > 0);
  // Select the previous filter and fill the new one, leaving Enter to the learner.
  assert.deepEqual(await page.evaluate(() => window.keyDowns), [
    0xffe3,
    0x2f,
    0x61,
    ...Array.from(desktop.steps[0].filter, (c) => c.charCodeAt(0)),
  ]);
  const submit = '[role="dialog"] form button[type="submit"]:enabled';
  const feedback = (text) =>
    page.waitForFunction(
      (value) =>
        document.querySelector('#lab-guide')?.innerText.includes(value),
      {},
      text,
    );
  await page.type('#terminal-answer', '192.0.2.7');
  await page.click(submit);
  await feedback('Review Answers.');
  assert.equal(await page.$(button('Continue to knowledge check')), null);
  assert.equal(await page.$('main input[name="answer"]'), null);
  await page.$eval('#terminal-answer', (input) => input.select());
  await page.keyboard.type('192.0.2.42');
  await page.click(submit);
  await feedback('The reply confirms it.');
  assert.deepEqual(checks, [{ answer: '192.0.2.7' }, { answer: '192.0.2.42' }]);
  // Only the server chooses the viewer, capture, and initial files.
  assert.deepEqual(launches, [{ challengeId: desktop.workspaceId }]);
  assert.deepEqual(quizzes, []);
  await page.click(button('Continue to knowledge check'));
  await page.waitForSelector('[role="dialog"]', { hidden: true });
  await page.click('main form label:last-child input[type="radio"]');
  await page.click(button('Check answer'));
  await page.waitForFunction(() =>
    document.body.innerText.includes('Correct · progress saved'),
  );
  assert.deepEqual(quizzes, [{ answer: 1, finding: '192.0.2.42' }]);
});
