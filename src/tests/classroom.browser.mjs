// Run with a local Next.js server using node --test src/tests/classroom.browser.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const base = new URL(process.env.CLASSROOM_BASE_URL || 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));

async function setup(t, isTeacher) {
  const browser = await puppeteer.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  await browser.setCookie({
    name: 'idToken',
    value: 'test-only',
    url: base.origin,
  });
  const teacher = {
    username: 'prof',
    firstName: 'Nora',
    lastName: 'Hsu',
    uid: 't1',
  };
  const student = {
    username: 'ace',
    firstName: 'Malik',
    lastName: 'Davis',
    uid: 's1',
  };
  const classroom = {
    id: 1,
    classCode: 'AbC123',
    name: 'Digital forensics',
    description: 'An introduction to file formats and forensic analysis.',
    students: [student],
    teachers: [teacher],
    numberOfSeats: 30,
    open: true,
    org: '',
    pricingPlan: 'student',
  };
  const assignment = {
    id: 'a1',
    name: 'File signatures',
    dueDate: '2035-12-21T04:59:00.000Z',
    category: 'homework',
    totalPoints: 20,
    latePenalty: 10,
    isOpen: true,
    classroom,
    challenge: {
      id: 'lab1',
      title: 'Identify the format',
      content: 'Inspect the file to identify the file type.',
      hints: [
        {
          order: 0,
          penalty: -2,
          message: isTeacher ? 'Read the header.' : null,
        },
      ],
      attachments: [],
    },
  };
  const post = {
    id: 1,
    createdAt: '2026-10-05T21:10:00Z',
    author: 'prof',
    message: 'Office hours are on Friday.',
  };
  const row = {
    uid: 's1',
    name: 'Malik Davis',
    finalGrade: 0,
    grades: { a1: { grade: 0, total: 20, late: true, submissionId: 17 } },
  };
  const submission = {
    id: 17,
    assignmentId: 'a1',
    grade: 90,
    isLate: true,
    createdAt: '2026-10-10T21:00:00Z',
    user: student,
    hintsUsed: [0],
  };
  const success = { success: true };
  const fixtures = {
    '/api/auth/session': { token: 'test-only' },
    '/account': {
      ...(isTeacher ? teacher : student),
      role: 'USER',
      profileImage: '/darkLogo.png',
      points: 130,
      hasCompletedOnboarding: true,
    },
    '/account/notifications': [],
    '/api/v1/sessions': { sessions: [], limit: 1, multiSession: false },
    '/classroom/all-classrooms': { ...success, teacher: [], student: [] },
    '/classroom/create': { success: false, message: 'Choose another name.' },
    '/classroom/join': { ...success, body: classroom },
    '/classroom/validate-invite-user': {
      ...success,
      body: { name: classroom.name, classCode: classroom.classCode },
    },
    '/classroom/classroom-by-classcode/AbC123': {
      ...success,
      isTeacher,
      body: { ...classroom, assignments: [assignment], announcements: [] },
    },
    '/classroom/announcements/AbC123': { ...success, body: post },
    '/classroom/getAccessToken': { ...success, body: 'token1' },
    '/classroom-assignments/create-new-assignment/AbC123': {
      ...success,
      body: { id: 'a1' },
    },
    '/classroom-assignments/fetch-assignment-teacher/a1': {
      ...success,
      isTeacher,
      body: assignment,
    },
    '/classroom-assignments/fetch-assignment-student/a1': {
      ...success,
      isTeacher,
      body: assignment,
    },
    '/classroom-assignments/check-flag': { ...success, body: { solved: true } },
    '/challenges/hints-update': { ...success, hintMessage: 'Read the header.' },
    '/submission/create/AbC123': { ...success, submissionId: 17, submission },
    '/submission/submission/17': { ...success, body: submission },
    '/submission/getSubmissionsForTeachers/1/a1': {
      ...success,
      body: [{ subId: 17, name: row.name, grade: 0 }],
    },
    '/submission/getStudentsSubmissionsFinalGrades/1': {
      ...success,
      rows: [row],
    },
    '/submission/student-finalgrade/AbC123': { ...success, row },
    '/submission/update-student-grade': success,
  };
  const requests = [];
  const errors = [];
  await page.setRequestInterception(true);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (req) => {
    const url = new URL(req.url());
    const headers = {
      'Access-Control-Allow-Origin': base.origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    };
    if (req.method() === 'OPTIONS')
      return req.respond({ status: 204, headers });
    const path = Object.keys(fixtures).find((key) =>
      url.pathname.endsWith(key),
    );
    if (path) {
      requests.push({
        path,
        method: req.method(),
        body: req.postData() ? JSON.parse(req.postData()) : undefined,
      });
      return req.respond({
        headers,
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(fixtures[path]),
      });
    }
    if (url.origin === base.origin && req.method() === 'GET')
      return req.continue();
    return req.abort();
  });
  async function layouts(name) {
    await page.mouse.move(2, 120);
    await page.evaluate(() => document.activeElement?.blur());
    for (const width of [320, 390, 1440]) {
      await page.setViewport({ width, height: 930 });
      await page.evaluate(() => document.fonts.ready.then(() => true));
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + ' overflows at ' + width,
      );
      if (process.env.CLASSROOM_SCREENSHOTS)
        await page.screenshot({
          path:
            process.env.CLASSROOM_SCREENSHOTS +
            '/' +
            name +
            '-' +
            width +
            '.png',
          fullPage: true,
        });
    }
  }
  const submit = (selector = 'main form') =>
    page.$eval(selector, (form) => form.requestSubmit());
  const goto = (path) => page.goto(new URL(path, base).href);
  const sent = (path) => requests.findLast((req) => req.path === path)?.body;
  return {
    goto,
    page,
    requests,
    fixtures,
    layouts,
    sent,
    submit,
    errors,
    classroom,
    post,
  };
}

test('teacher creates a class, posts, assigns a lab, reviews zero and updates grades', async (t) => {
  const {
    goto,
    page,
    fixtures,
    layouts,
    sent,
    submit,
    errors,
    classroom,
    post,
  } = await setup(t, true);
  await goto('/groups');
  await page.waitForSelector('main h2::-p-text(Start your first class)');
  await layouts('empty');
  await page.click('main a[href="/groups/create"]');
  await page.waitForSelector('#course_name');
  await page.type('#course_name', classroom.name);
  await page.type('#course_seats', '30');
  await layouts('create');
  await submit();
  await page.waitForSelector('main [role=alert]::-p-text(Choose another name)');
  fixtures['/classroom/create'] = { success: true, body: classroom };
  await submit();
  await page.waitForSelector(
    'main nav[aria-label="Classroom"] a[href$="/home"][aria-current]',
  );
  assert.equal(sent('/classroom/create').numberOfSeats, 30);
  assert.equal(sent('/classroom/create').org, '');
  await page.click('main button::-p-text(New post)');
  await page.waitForSelector('[role=dialog] textarea');
  await page.type('[role=dialog] textarea', post.message);
  await submit('[role=dialog] form');
  await page.waitForSelector('main article');
  assert.equal(sent('/classroom/announcements/AbC123').message, post.message);
  await layouts('overview');
  await page.click('main a[href$="/new-assignment"]');
  await page.waitForSelector('#assignment-title');
  await page.type('#assignment-title', 'File signatures');
  await page.$eval('#assignment-due-date', (el) => {
    el.value = '2035-12-20';
  });
  await page.type('#challengeName', 'Identify the format');
  await page.type('#content', 'Inspect the file to identify the file type.');
  await page.type('#solution', 'abc');
  await layouts('new-assignment');
  await submit();
  await page.waitForSelector('main a[href$="/edit-assignment/a1"]');
  const payload = sent('/classroom-assignments/create-new-assignment/AbC123');
  assert.equal(
    payload.assignmentInfo.dueDate,
    await page.evaluate(() => new Date('2035-12-20T23:59').toISOString()),
  );
  assert.equal(payload.challengeInfo.solution, 'abc');
  await page.waitForSelector('main a[href*="/submissions/17"]');
  await page.click('main nav a[href$="/gradebook"]');
  const edit = 'main button[aria-label^="Edit grade"]';
  await page.waitForSelector(edit);
  assert.equal(await page.$eval(edit, (el) => el.textContent), '0/20');
  await layouts('grades');
  await page.click(edit);
  await page.waitForSelector('input[name="grade"]');
  await page.$eval('input[name="grade"]', (el) => {
    el.value = '15';
  });
  await submit('[role=dialog] form');
  await page.waitForSelector('[role=dialog]', { hidden: true });
  assert.deepEqual(sent('/submission/update-student-grade'), {
    uid: 's1',
    assignmentId: 'a1',
    newGrade: 75,
  });
  await page.click('main nav a[href$="/settings"]');
  await page.waitForSelector('#course_name');
  await layouts('settings');
  await page.click('main button::-p-text(Invite teacher)');
  await page.waitForSelector('[role=dialog] input[type=email]');
  await page.type('[role=dialog] input[type=email]', 'teacher@example.com');
  await submit('[role=dialog] form');
  await page.waitForSelector('[role=dialog] input[readonly]:not([type=email])');
  assert.equal(
    await page.$eval(
      '[role=dialog] input[readonly]:not([type=email])',
      (el) => el.value,
    ),
    new URL('/groups/invites/AbC123/token1', base).href,
  );
  assert.deepEqual(errors, []);
});

test('student joins by code, opens a hint and submits, with no teacher requests or double penalty', async (t) => {
  const { goto, page, requests, layouts, sent, submit, errors } = await setup(
    t,
    false,
  );
  await goto('/groups');
  await page.waitForSelector('main h2::-p-text(Start your first class)');
  await page.click('main button::-p-text(Join class)');
  await page.waitForSelector('#joinCode');
  await page.type('#joinCode', ' AbC123 ');
  await submit('[role=dialog] form');
  await page.waitForSelector('main nav a[href$="/student-gradebook"]');
  assert.deepEqual(sent('/classroom/join'), {
    classCode: 'AbC123',
    isTeacher: false,
  });
  assert.equal(await page.$('main a[href$="/new-assignment"]'), null);
  await page.click('main a[href="/assignments/student/a1"]');
  await page.waitForSelector('#student-flag-input');
  await layouts('student-lab');
  await page.click('main button::-p-text(Show hint 1)');
  await page.waitForSelector('main p::-p-text(Read the header.)');
  assert.equal(sent('/challenges/hints-update').hintsUsed, 0);
  await page.type('#student-flag-input', 'abc');
  await page.click('main button::-p-text(Check flag)');
  await page.waitForSelector('main [role=status]::-p-text(Correct flag)');
  await page.click('main button::-p-text(Submit assignment)');
  await page.waitForSelector('main a[href$="/submissions/17"]');
  assert.deepEqual(sent('/submission/create/AbC123'), {
    assignmentId: 'a1',
    keyword: 'abc',
    terminalIdentifier: '',
  });
  await page.click('main a[href$="/submissions/17"]');
  await page.waitForSelector('main strong::-p-text(90%)');
  await page.click('main button::-p-text(Load recording)');
  await page.waitForSelector(
    'main [role=alert]::-p-text(This recording is unavailable.)',
  );
  await page.click('main nav a[href$="/student-gradebook"]');
  await page.waitForSelector('main a[href$="/submissions/17"]');
  assert.equal(
    requests.some(
      (req) =>
        req.path.includes('ForTeachers') ||
        req.path.includes('getStudentsSubmissionsFinalGrades'),
    ),
    false,
  );
  assert.deepEqual(errors, []);
});

test('invited teacher can accept before gaining access to classroom details', async (t) => {
  const { goto, page, requests, sent, errors } = await setup(t, true);
  await goto('/groups/invites/AbC123/token1');
  await page.waitForSelector('main button::-p-text(Accept invitation)');
  assert.equal(
    requests.some((req) => req.path.includes('classroom-by-classcode')),
    false,
  );
  await page.click('main button::-p-text(Accept invitation)');
  await page.waitForSelector('main nav a[href$="/gradebook"]');
  assert.deepEqual(sent('/classroom/join'), {
    classCode: 'AbC123',
    token: 'token1',
    isTeacher: true,
  });
  assert.deepEqual(errors, []);
});

test('both classroom roles are searchable and teacher challenge edits retain the lab details', async (t) => {
  const { goto, page, fixtures, layouts, sent, submit, errors, classroom } =
    await setup(t, true);
  fixtures['/classroom/all-classrooms'] = {
    success: true,
    teacher: [
      classroom,
      {
        ...classroom,
        classCode: 'SC100',
        name: 'Security fundamentals',
        open: false,
        description: 'Core concepts for the spring semester.',
      },
    ],
    student: [
      {
        ...classroom,
        classCode: 'WR003',
        name: 'Web development',
        description: 'Exploring web fundamentals.',
      },
      {
        ...classroom,
        classCode: 'Prg101',
        name: 'Programming',
        description: 'An introduction to data structures.',
      },
    ],
  };
  fixtures['/challenges/solution/lab1/AbC123'] = {
    success: true,
    body: { keyword: 'abc' },
  };
  fixtures['/challenges/update-assignment-challenge'] = { success: true };
  await goto('/groups');
  await page.waitForSelector('main input[type=search]');
  await layouts('classrooms');
  await page.type('main input[type=search]', 'AbC123');
  await page.waitForFunction(
    () => document.querySelectorAll('main a[href$="/home"]').length === 1,
  );
  await page.click('main a[href$="/AbC123/home"]');
  await page.waitForSelector('main a[href="/assignments/teacher/a1"]');
  await page.click('main a[href="/assignments/teacher/a1"]');
  await page.waitForSelector('main a[href$="/edit-assignment/a1"]');
  await page.click('main a[href$="/edit-assignment/a1"]');
  await page.waitForSelector('#assignment-title');
  await page.click('main button::-p-text(Edit challenge)');
  await page.waitForSelector('#solution');
  assert.equal(await page.$eval('#solution', (el) => el.value), 'abc');
  await page.type('#challengeName', ' (updated)');
  await submit();
  await page.waitForSelector('main a[href$="/edit-assignment/a1"]');
  const updated = sent('/challenges/update-assignment-challenge');
  assert.equal(updated.name, 'Identify the format (updated)');
  assert.equal(updated.hints[0], 'Read the header.');
  assert.equal(updated.penalty[0], -2);
  assert.deepEqual(errors, []);
});
