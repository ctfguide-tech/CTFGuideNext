// Start a local Next dev server before running node --test src/tests/learning.browser.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.LEARN_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

test('save checked lessons across navigation and keep locked materials off the client', async (t) => {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.setViewport({ width: 360, height: 800 });
  let premium = false;
  const completed = new Set();
  const fetched = [];
  const sent = [];
  const modules = [false, true].map((paid) => ({
    id: paid ? 'workshop' : 'intro',
    title: paid ? 'Audit workshop' : 'First steps',
    description: 'A fictional exercise',
    premium: paid,
    lessons: (paid ? ['advanced'] : ['first', 'second']).map((id) => ({
      id,
      title: 'Lesson ' + id,
      minutes: 4,
      hasAI: true,
    })),
  }));
  const path = {
    id: 'ai-cyber-master',
    title: 'AI Cyber Master',
    level: 'Intermediate',
    description: 'Practice',
    modules,
  };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const url = new URL(req.url());
    const { pathname } = url;
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };
    const json = (body, status = 200) =>
      req.respond({
        status,
        headers,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    if (req.method() === 'OPTIONS')
      return req.respond({ status: 204, headers });
    if (pathname === '/api/auth/session') return json({ token: 'local-test' });
    if (
      url.origin === base.origin &&
      (req.isNavigationRequest() ||
        pathname.startsWith('/_next/') ||
        pathname.includes('.'))
    )
      return req.continue();
    if (pathname.endsWith('/account'))
      return json({ username: 'learner', role: 'USER', points: 12 });
    if (pathname.endsWith('/account/notifications')) return json([]);
    if (pathname.endsWith('/sessions')) return json({ sessions: [], limit: 1 });
    if (!pathname.includes('/learning/')) return req.abort();
    if (req.headers().authorization !== 'Bearer local-test')
      return json({}, 401);
    const usage = { tokensRemaining: 9500, unlimited: premium };
    if (pathname.endsWith('/access'))
      return json({ isPremium: premium, trialEligible: !premium, premiumUntil: null });
    if (pathname.endsWith('/catalog'))
      return json({
        paths: [path],
        isPremium: premium,
        completed: [...completed],
        lastCompleted: [...completed].at(-1),
        usage,
      });
    const [id, action] = pathname.split('/lessons/')[1].split('/');
    if (!action) {
      fetched.push(id);
      return json({
        lesson: {
          id,
          title: 'Lesson ' + id,
          intro: 'Open ' + id,
          concept: 'Observe',
          example: 'One row',
          exercise: 'Compare',
          takeaway: 'Keep checking',
          terminal: {
            goal: 'Check the record count.',
            verify: 'How many succeeded?',
            files: ['sample.txt'],
            steps: [{ command: 'cat sample.txt', note: 'Read the result' }],
            workspaceId: 'learn-intro',
            workspaceTitle: 'Learn · First steps',
            investigation: {
              brief: 'Inspect the service report.',
              claim: 'All attempts succeeded.',
              hint: 'Compare the two records.',
              evidence: [
                { id: 'A', label: 'Request status' },
                { id: 'B', label: 'Time of day' },
              ],
            },
          },
          check: { question: 'How many rows?', options: ['Two', 'One'] },
        },
      });
    }
    const body = JSON.parse(await req.fetchPostData());
    if (action === 'ai') {
      sent.push(body);
      return json({
        response: 'Model reply for ' + body.focus,
        usage: { ...usage, tokensRemaining: 9100 },
      });
    }
    if (action === 'terminal-check') {
      const checks = {
        answer: body.answer === '1',
        verdict: body.verdict === 'contradicted',
        evidence: body.evidence.join(',') === 'A',
      };
      const correct = Object.values(checks).every(Boolean);
      return json({
        checks,
        correct,
        explanation: correct
          ? 'One failure confirmed.'
          : 'Check your evidence.',
      });
    }
    if (body.answer === 1) completed.add(id);
    return json({ correct: body.answer === 1, explanation: 'Count the rows.' });
  });
  const wait = (value) =>
    page.waitForFunction(
      (text) => document.body.innerText.includes(text),
      {},
      value,
    );
  const click = async (text) => {
    const el = await page.evaluateHandle(
      (value) =>
        [
          ...document.querySelectorAll(
            'main button, main a, [role=dialog] button',
          ),
        ].find((item) => item.offsetWidth && item.textContent.trim() === value),
      text,
    );
    assert.ok(el.asElement(), text);
    await el.click();
  };

  await page.goto(new URL('/learn/lessons/first', base).href);
  await wait('Open first');
  await page.click('main summary');
  await page.type('main textarea', 'Private scratchpad');
  await click('Open terminal');
  await wait('Plan the investigation');
  await click('Plan the investigation');
  await wait('Model reply for plan');
  await click('Record finding');
  await page.click('label:has(input[value="contradicted"])');
  await page.click('input[value="B"]');
  await page.type('#terminal-answer', '1');
  await click('Challenge my finding');
  await wait('Model reply for challenge');
  await click('Check finding');
  await wait('Check your evidence.');
  assert.equal(completed.size, 0);
  assert.equal(
    await page.evaluate(() =>
      document.body.innerText.includes('Draft a handoff'),
    ),
    false,
  );
  await page.click('input[value="B"]');
  await page.click('input[value="A"]');
  await click('Check finding');
  await wait('One failure confirmed.');
  await click('Draft a handoff');
  await wait('Model reply for debrief');
  assert.deepEqual(sent, [
    { focus: 'plan' },
    { focus: 'challenge', verdict: 'contradicted', evidence: ['B'] },
    { focus: 'debrief', answer: '1', verdict: 'contradicted', evidence: ['A'] },
  ]);
  await click('Continue lesson');
  await wait('Finding verified');
  assert.equal(completed.size, 0);
  await page.click('main input[type=radio]');
  await click('Check answer');
  await wait('Not quite');
  assert.equal(completed.size, 0);
  await page.click('main form label:last-child input');
  await click('Check answer');
  await wait('progress saved');
  await click('Next lesson');
  await wait('Open second');
  assert.equal(await page.$eval('aside progress', (el) => el.value), 1);
  assert.equal(await page.$eval('main textarea', (el) => el.value), '');
  await page.click('main form label:last-child input');
  await click('Check answer');
  await wait('Next Premium lesson');
  await click('Next Premium lesson');
  await wait('Review free trial');
  const offer = await page.$eval('main a[href^="/settings/billing?lesson="]', (a) => a.getAttribute('href'));
  assert.equal(offer, '/settings/billing?lesson=advanced');
  assert.deepEqual(fetched, ['first', 'second']);
  assert.equal(await page.$('main pre'), null);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  premium = true;
  await page.reload();
  await wait('Open advanced');
  await click('Open terminal');
  await wait('Unlimited with Premium');
  await click('Back to lesson');
  await page.click('main form label:last-child input');
  await click('Check answer');
  await wait('Path complete');
  assert.equal(completed.size, 3);
});
