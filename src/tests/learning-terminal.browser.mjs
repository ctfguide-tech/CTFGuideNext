// Run with a local Next server. Neither a live account nor a terminal gateway is needed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

const terminal = {
  workspaceId: 'learn-intro',
  workspaceTitle: 'Learn · First steps',
  goal: 'Find the winning team.',
  files: ['results.csv'],
  steps: [
    { command: 'cat results.csv', note: 'Read the results.' },
    { command: 'head -n 1 results.csv', note: 'Check the first team.' },
  ],
  verify: 'Which team won?',
};
const lesson = {
  id: 'first',
  title: 'Read the results',
  minutes: 4,
  intro: 'Review the scoreboard.',
  example: 'Winners',
  check: { question: 'What kind of file?', options: ['CSV', 'ZIP'] },
  terminal,
};
const unit = {
  id: 'intro',
  title: 'First steps',
  description: 'A fictional exercise',
  lessons: [{ id: lesson.id, title: lesson.title, minutes: lesson.minutes }],
};

test('lesson terminals launch on request, preserve other work, and paste without running', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport({ width: 1280, height: 800 });
  // Keep the real xterm input handler and Next dev socket. Mock the PTY only.
  await page.evaluateOnNewDocument(() => {
    window.terminalInput = [];
    window.WebSocket = new Proxy(window.WebSocket, {
      construct(Target, args) {
        if (!args[0].startsWith('ws://terminal.test/'))
          return new Target(...args);
        const socket = {
          readyState: Target.OPEN,
          send(raw) {
            const { type, data } = JSON.parse(raw);
            if (type === 'input') window.terminalInput.push(data);
          },
          close() {
            this.readyState = Target.CLOSED;
          },
        };
        queueMicrotask(() => socket.onopen?.());
        return socket;
      },
    });
  });

  const session = {
    sessionId: 'lab-session',
    challengeId: terminal.workspaceId,
    challengeTitle: terminal.workspaceTitle,
    minutesRemaining: 60,
  };
  const ticket = { ...session, wsUrl: 'ws://terminal.test/lab' };
  let sessions = [{ sessionId: 'old-session', challengeId: 'playground' }];
  const launches = [];
  const checks = [];
  let lessonReads = 0;
  const otherActions = [];
  let attachments = 0;
  let locked = false;
  let guest = false;
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const { origin, pathname } = new URL(request.url());
    const method = request.method();
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
    };
    const json = (body, status = 200) =>
      request.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    if (method === 'OPTIONS') return request.respond({ status: 204, headers });
    if (pathname === '/api/auth/session')
      return json({ token: guest ? null : 'local-test' });
    if (
      origin === base.origin &&
      (request.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return request.continue();
    if (pathname.endsWith('/account'))
      return json({ username: 'learner', role: 'USER' });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/learning/lessons/first')) lessonReads++;
    const preview = pathname.endsWith('/learning/preview');
    if (!preview && request.headers().authorization !== 'Bearer local-test')
      return json({}, 401);
    if (preview || pathname.endsWith('/learning/catalog')) {
      return json({
        paths: [
          {
            id: 'first-path',
            title: 'Practice',
            modules: [{ ...unit, premium: locked }],
          },
        ],
        isPremium: false,
        completed: [],
      });
    }
    if (pathname.endsWith('/learning/lessons/first')) return json({ lesson });
    if (pathname.endsWith('/learning/lessons/first/terminal-check')) {
      const body = JSON.parse(await request.fetchPostData());
      checks.push(body);
      const correct = body.answer === 'Blue';
      return json({
        correct,
        explanation: correct ? 'Blue finished first.' : 'Review the first row.',
      });
    }
    if (!pathname.includes('/api/v1/sessions')) return request.abort();
    if (method === 'GET' && pathname.endsWith('/sessions'))
      return json({ sessions, limit: 1 });
    if (method === 'GET' && pathname.endsWith('/sessions/lab-session')) {
      attachments++;
      return json(ticket);
    }
    if (method === 'POST' && pathname.endsWith('/sessions')) {
      launches.push(JSON.parse(await request.fetchPostData()));
      if (sessions.length)
        return json({ code: 'SESSION_LIMIT', sessions, limit: 1 }, 409);
      sessions = [session];
      return json(ticket, 201);
    }
    otherActions.push([method, pathname]);
    return json({}, 404);
  });

  const wait = (text) =>
    page.waitForFunction(
      (value) => document.body.innerText.includes(value),
      {},
      text,
    );
  const click = async (text) => {
    const button = await page.waitForFunction(
      (value) =>
        [...document.querySelectorAll('button')].find(
          (el) =>
            el.offsetWidth && !el.disabled && el.textContent.trim() === value,
        ),
      {},
      text,
    );
    await button.asElement().click();
  };
  const close = async () => {
    await page.click('button[aria-label="Back to lesson"]');
    await page.waitForSelector('[role="dialog"]', { hidden: true });
  };

  await page.goto(new URL('/learn/lessons/first', base).href);
  await wait('Open terminal');
  await page.click('main details:has(ol) summary');
  await wait(terminal.steps[0].command);
  assert.deepEqual(launches, []);
  await click('Open terminal');
  await wait('Stop a terminal to continue?');
  await click('Cancel');
  await wait('Launch terminal');
  await close();
  assert.deepEqual(launches, [{ challengeId: terminal.workspaceId }]);
  assert.deepEqual(otherActions, []);

  // The existing session expires separately. A fresh attempt can now succeed.
  sessions = [];
  await click('Open terminal');
  const paste = 'button[aria-label="Paste command 1"]:enabled';
  await page.waitForSelector(paste, { visible: true });
  assert.deepEqual(await page.evaluate(() => window.terminalInput), []);
  await page.click(paste);
  await page.waitForFunction(() => window.terminalInput.length === 1);
  assert.deepEqual(await page.evaluate(() => window.terminalInput), [
    terminal.steps[0].command,
  ]);
  const answer = '[role="dialog"] input[name="terminal-answer"]';
  await page.type(answer, 'Red');
  await click('Check output');
  await wait('Review the first row.');
  await page.$eval(answer, (input) => input.select());
  await page.keyboard.type('Blue');
  assert.equal(await page.$eval(answer, (input) => input.value), 'Blue');
  await click('Check output');
  await wait('Blue finished first.');
  assert.deepEqual(checks, [{ answer: 'Red' }, { answer: 'Blue' }]);
  await close();

  await page.setViewport({ width: 320, height: 800 });
  await click('Open terminal');
  await wait('Connected');
  await wait('Blue finished first.');
  assert.equal(attachments, 1);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
  await click('Expand');
  await click('Show terminal');
  await click('Hide instructions');
  await click('Show instructions');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', { hidden: true });
  for (const signedOut of [false, true]) {
    guest = signedOut;
    locked = !signedOut;
    await page.reload();
    await wait(guest ? 'Start learning for free' : 'View Premium plan');
    assert.equal(lessonReads, 1);
    assert.equal(await page.$('main button[aria-haspopup="dialog"]'), null);
  }
  assert.deepEqual(launches, [
    { challengeId: terminal.workspaceId },
    { challengeId: terminal.workspaceId },
  ]);
  assert.deepEqual(otherActions, []);
});
