// Run with a local Next server. Keep the lesson form and noVNC client real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

// These fixtures deliberately use invented answers, never the live exercise keys.
const cases = [
  {
    id: 'wireshark-dns',
    tool: 'wireshark',
    label: 'Wireshark',
    file: 'helpdesk.pcap',
    filter: 'dns.qry.name == "helpdesk.test" && dns.flags.response == 1',
    placeholder: 'IPv4 address',
    answer: '192.0.2.42',
  },
  {
    id: 'wireshark-http',
    tool: 'wireshark',
    label: 'Wireshark',
    file: 'cache.pcap',
    filter: 'http.response.code == 304',
    placeholder: 'ETag without quotes',
    answer: 'example-v2',
  },
  {
    id: 'sqlite-timeline',
    tool: 'sqlitebrowser',
    label: 'DB Browser',
    file: 'audit.sqlite',
    placeholder: 'Event ID',
    answer: 'EV-005',
  },
  {
    id: 'exiftool-metadata',
    tool: 'exiftool',
    label: 'ExifTool',
    file: 'photo.jpg',
    placeholder: 'HH:MM:SS in UTC',
    answer: '03:08:11',
  },
  {
    id: 'live-containment',
    tool: 'incident',
    label: 'Incident response',
    file: 'incident.json',
    placeholder: 'IR-XXXXXXXX',
    answer: 'IR-1234ABCD',
  },
];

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

for (const exercise of cases) {
  test(
    exercise.id + ' opens its assigned viewer and requires a verified finding',
    (t) => checkDesktop(t, exercise),
  );
}

async function checkDesktop(
  t,
  { id, tool, label, file, filter, placeholder, answer },
) {
  const incident = tool === 'incident';
  const open = incident ? 'Open response console' : 'Open ' + label;
  const summary = {
    id,
    title: 'Review ' + file,
    minutes: 6,
    desktopOnly: true,
  };
  const unit = {
    id: 'evidence',
    title: 'Evidence review',
    description: 'Inspect a saved file.',
    premium: true,
    lessons: [summary],
  };
  const desktop = {
    workspaceId: 'learn-desktop-' + id,
    tool,
    placeholder,
    files: [file],
    steps: incident
      ? [
          { title: 'Check the log', note: 'Compare both sessions.' },
          { title: 'Confirm the response', note: 'Review the new requests.' },
        ]
      : [
          {
            title: 'Look at the evidence',
            note: 'Select the first record.',
            // Even malformed lesson data must never turn another app into a filter target.
            filter: filter || 'unexpected-filter',
          },
          { title: 'Compare the results', note: 'Review both entries.' },
        ],
  };
  const lesson = {
    ...summary,
    intro: 'Review the file.',
    example: 'A practice entry.',
    check: {
      question: 'What did you compare?',
      options: ['Charts', 'Entries'],
    },
    terminal: {
      goal: 'Compare two entries.',
      files: desktop.files,
      steps: [],
      verify: incident ? 'Enter the console receipt.' : 'Which value changed?',
      desktop,
    },
  };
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
      const correct = body.answer === answer;
      return json({
        correct,
        explanation: correct
          ? 'The second entry confirms it.'
          : 'Check the second entry.',
      });
    }
    if (method === 'POST' && pathname.endsWith(endpoint + '/check')) {
      const body = JSON.parse(await req.fetchPostData());
      quizzes.push(body);
      return json({
        correct: body.answer === 1 && body.finding === answer,
        explanation: 'The saved file contains two entries.',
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
  await page.waitForSelector(button(open), { visible: true });
  assert.ok(
    await page.$('::-p-aria([role="heading"][name="' + label + ' lab"])'),
  );
  const lessonText = await page.$eval('main', (el) => el.innerText);
  assert.ok(
    lessonText.includes('Verify your finding in the ' + label + ' lab first.'),
  );
  if (!filter)
    assert.doesNotMatch(
      lessonText,
      /wireshark|packet example|read the response/i,
    );
  assert.equal(await page.$(button('Open terminal')), null);
  assert.equal(await page.$('main input[name="answer"]'), null);
  assert.deepEqual(launches, []);
  await page.click(button(open));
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
  assert.ok(guide.includes(file));
  assert.doesNotMatch(guide, /Optional terminal commands|unexpected-filter/);
  for (const { title, note } of desktop.steps) {
    assert.ok(guide.includes(title), title);
    assert.ok(guide.includes(note), note);
  }
  if (incident) {
    assert.match(guide, /access\.jsonl/);
    assert.equal(await page.$('#terminal-answer'), null);
    await page.click(button('Record finding'));
    await page.waitForSelector('#terminal-answer', { visible: true });
    assert.match(
      await page.$eval('#lab-guide', (el) => el.innerText),
      /K-17.*403.*WS-04.*200/s,
    );
    await page.click(button('1. Investigate'));
    await page.setViewport({ width: 390, height: 844 });
    await page.click(button('Expand instructions'));
    await page.click(button('2. Your finding'));
    await page.waitForSelector(
      '[aria-label="Interactive Linux desktop"] canvas',
      { visible: true },
    );
    await page.waitForSelector(button('Verify receipt'), { visible: true });
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('[role="dialog"]').scrollWidth <= innerWidth,
      ),
    );
  }
  assert.ok(
    (await page.$eval('#lab-guide', (el) => el.innerText)).includes(
      lesson.terminal.verify,
    ),
  );
  assert.equal(
    await page.$eval('#terminal-answer', (input) => input.placeholder),
    placeholder,
  );
  if (filter) {
    assert.match(guide, /display filters/i);
    assert.ok(guide.includes(filter));
    const fill = 'button[aria-label="Fill filter for step 1"]:enabled';
    await page.waitForSelector(fill, { visible: true });
    await page.click(fill);
    await page.waitForFunction(() => window.keyDowns.length > 0);
    // Focus and replace the filter, leaving Enter to the learner.
    assert.deepEqual(await page.evaluate(() => window.keyDowns), [
      0xffe3,
      0x2f,
      0x61,
      ...Array.from(filter, (c) => c.charCodeAt(0)),
    ]);
  } else {
    assert.doesNotMatch(guide, /display filters|Wireshark|Fill filter/i);
    if (!incident)
      assert.match(guide, tool === 'exiftool' ? /ExifTool/ : /Browse Data/);
    assert.deepEqual(await page.evaluate(() => window.keyDowns), []);
  }
  const submit = '[role="dialog"] form button[type="submit"]:enabled';
  const feedback = (text) =>
    page.waitForFunction(
      (value) =>
        document.querySelector('#lab-guide')?.innerText.includes(value),
      {},
      text,
    );
  await page.type('#terminal-answer', 'incorrect');
  await page.click(submit);
  await feedback('Check the second entry.');
  assert.equal(await page.$(button('Continue to knowledge check')), null);
  assert.equal(await page.$('main input[name="answer"]'), null);
  await page.$eval('#terminal-answer', (input) => input.select());
  await page.keyboard.type(answer);
  await page.click(submit);
  await feedback('The second entry confirms it.');
  assert.deepEqual(checks, [{ answer: 'incorrect' }, { answer }]);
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
  assert.deepEqual(quizzes, [{ answer: 1, finding: answer }]);
}
