import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { after, test } from 'node:test';
import { PDFDocument, PDFName } from 'pdf-lib';
import sharp from 'sharp';
import { isPublicRoute } from '../middleware.js';

const site = 'https://learn.example.test';
const api = 'https://api.example.test';
const original = {
  NEXT_PUBLIC_FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL,
  CTFGUIDE_INTERNAL_API_URL: process.env.CTFGUIDE_INTERNAL_API_URL,
  TZ: process.env.TZ,
};
Object.assign(process.env, {
  NEXT_PUBLIC_FRONTEND_URL: site + '/',
  CTFGUIDE_INTERNAL_API_URL: api + '/',
  TZ: 'America/Los_Angeles',
});
after(() => {
  for (const [name, value] of Object.entries(original)) {
    if (value == null) delete process.env[name];
    else process.env[name] = value;
  }
});

// Resolve the same @/ imports as Next when testing the server route in Node.
const alias = registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith('@/')) return next(specifier, context);
    return next(
      new URL('../' + specifier.slice(2) + '.js', import.meta.url).href,
      context,
    );
  },
});
const {
  certificateId,
  certificatePath,
  certificateUrl,
  certificateFile,
  previewUrl,
  parseVerification,
  linkedinAddUrl,
  formatIssueDate,
} = await import('../components/learn/academy/certificates.js');
const { lookupCertificate } = await import('../server/certificates/lookup.js');
const { default: download } = await import('../pages/api/certificates/[id].js');
alias.deregister();

const certificate = {
  id: 'CG-A4B931C7-D988-4219-BA75-0123456789AB',
  issuedAt: '2027-01-01T00:01:00.000Z',
  username: 'public-learner',
  lessonId: 'first',
  lessonTitle: 'Privacy & access #1',
  moduleTitle: 'Investigations',
  pathTitle: 'Data + AI',
  pathId: 'data-ai',
};
const { id } = certificate;
const path = '/learn/certificates/' + id;

test('certificates have public verification routes and canonical, case-insensitive IDs', () => {
  assert.ok(isPublicRoute('/learn/certificates'));
  assert.ok(isPublicRoute(path));
  assert.equal(certificateId('  ' + id.toLowerCase() + ' '), id);
  assert.equal(certificatePath(certificate), path);
  assert.equal(certificateUrl(certificate), site + path);
  assert.equal(
    certificateFile(certificate, 'pdf'),
    '/api/certificates/' + id + '?format=pdf',
  );
  assert.equal(
    previewUrl(certificate),
    site + '/api/certificates/' + id + '?format=social',
  );
  for (const input of [
    id,
    id.toLowerCase(),
    site + path,
    'https://ctfguide.com' + path.toLowerCase() + '/?share=1#card',
  ])
    assert.equal(parseVerification(input), id);
});

test('rejects malformed credentials, lookalike domains and links to unrelated pages', () => {
  for (const input of [
    '',
    undefined,
    null,
    [id],
    id.slice(3),
    id + '0',
    id.replace('-4219-', '-5219-'),
    id.replace('-BA75-', '-0A75-'),
    id.replace('A4B9', 'XXXX'),
  ])
    assert.equal(certificateId(input), null);
  for (const input of [
    'https://ctfguide.com.evil.test' + path,
    'https://ctfguide.com@evil.test' + path,
    'http://ctfguide.com' + path,
    'https://ctfguide.com:8443' + path,
    '//ctfguide.com' + path,
    'javascript:alert(1)',
    site + '/users/' + id,
    site + '/?id=' + id,
    site + path + '/download',
    site + path + '%2Fextra',
  ])
    assert.equal(parseVerification(input), null, input);
});

test('LinkedIn receives the UTC issue month, correct issuer, title, ID and no-login URL', () => {
  assert.equal(formatIssueDate(certificate.issuedAt), 'January 1, 2027');
  const link = new URL(linkedinAddUrl(certificate));
  assert.equal(
    link.origin + link.pathname,
    'https://www.linkedin.com/profile/add',
  );
  assert.deepEqual(Object.fromEntries(link.searchParams), {
    startTask: 'CERTIFICATION_NAME',
    name: 'Privacy & access #1 — Data + AI',
    organizationName: 'CTFGuide',
    issueMonth: '1',
    issueYear: '2027',
    certId: id,
    certUrl: site + path,
  });
});

test('verification only fetches a matching live record from the configured API', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ certificate }),
  );
  assert.deepEqual(await lookupCertificate('../not-an-id'), { status: 404 });
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(await lookupCertificate(id.toLowerCase()), {
    status: 200,
    certificate,
  });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, api + '/learning/certificates/' + id);
  assert.equal(options.cache, 'no-store');
  assert.equal(options.redirect, 'error');
  assert.equal(options.headers, undefined);
  for (const [reply, status] of [
    [() => new Response(null, { status: 404 }), 404],
    [() => new Response(null, { status: 500 }), 503],
    [
      () => Response.json({ certificate: { ...certificate, id: 'other' } }),
      503,
    ],
    [() => Response.json({}), 503],
    [
      () => {
        throw Error('offline');
      },
      503,
    ],
  ]) {
    fetch.mock.mockImplementation(reply);
    assert.deepEqual(await lookupCertificate(id), { status });
  }
});

async function requestFile(format, method = 'GET', query = {}) {
  const response = {
    headers: new Headers(),
    setHeader(key, value) {
      this.headers.set(key, value);
    },
    status(code) {
      this.code = code;
      return this;
    },
    end(bytes) {
      this.bytes = bytes;
    },
  };
  await download({ method, query: { id, format, ...query } }, response);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
  return response;
}

test('downloads reject unsupported requests and never render an unverified ID', async (t) => {
  const fetch = t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(null, { status: 404 }),
  );
  const write = await requestFile('pdf', 'POST');
  assert.equal(write.code, 405);
  assert.equal(write.headers.get('allow'), 'GET, HEAD');
  assert.equal((await requestFile('html')).code, 400);
  assert.equal((await requestFile('pdf', 'GET', { id: [id] })).code, 404);
  assert.equal(fetch.mock.callCount(), 0);
  const unknown = await requestFile('pdf');
  assert.equal(unknown.code, 404);
  assert.equal(unknown.bytes, undefined);
  fetch.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.equal((await requestFile('social')).code, 503);
});

test('downloaded PDF and shareable images are built from verified data only', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ certificate }),
  );
  const file = await requestFile('pdf', 'GET', {
    lessonTitle: 'forged title',
    username: 'other',
  });
  assert.equal(file.code, 200);
  assert.equal(file.headers.get('content-type'), 'application/pdf');
  assert.equal(
    file.headers.get('content-disposition'),
    'attachment; filename="CTFGuide-' + id + '.pdf"',
  );
  assert.equal(Number(file.headers.get('content-length')), file.bytes.length);
  const pdf = await PDFDocument.load(file.bytes);
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(pdf.getSubject(), id);
  assert.ok(pdf.getTitle().includes(certificate.lessonTitle));
  const links = pdf.getPage(0).node.Annots().asArray();
  assert.ok(links.length);
  for (const ref of links) {
    const action = pdf.context.lookup(ref).lookup(PDFName.of('A'));
    assert.equal(action.lookup(PDFName.of('URI')).decodeText(), site + path);
  }
  for (const [format, width, height] of [
    ['image', 1800, 1200],
    ['social', 1200, 630],
  ]) {
    const image = await requestFile(format);
    assert.equal(image.code, 200);
    assert.equal(image.headers.get('content-type'), 'image/png');
    const metadata = await sharp(image.bytes).metadata();
    assert.deepEqual(
      [metadata.format, metadata.width, metadata.height],
      ['png', width, height],
    );
  }
  const head = await requestFile('social', 'HEAD');
  assert.equal(head.code, 200);
  assert.equal(head.bytes, undefined);
  assert.ok(Number(head.headers.get('content-length')) > 0);
  assert.equal(fetch.mock.callCount(), 4);
});
