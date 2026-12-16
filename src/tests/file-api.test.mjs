import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import uploadFile, { getAttachments, getFile, selectedAttachmentIds } from '../utils/file-api.js';
import { clearAuthSession, setAuthSession } from '../utils/request.js';

const payload = new Uint8Array([0, 1, 2, 255]);
const attachment = {
  id: 'a963f624-b554-4a67-ab08-5135152401ef',
  name: 'Data (original).bin',
  size: payload.length,
  sha256: createHash('sha256').update(payload).digest('hex'),
};

async function authenticated(t, responder) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === '/api/auth/session') return Response.json({});
    calls.push({ url, ...init });
    return responder();
  });
  await setAuthSession('fixture-session');
  t.after(() => clearAuthSession());
  return calls;
}

describe('challenge file client', () => {
  it('sends the file only, using the current bearer session', async (t) => {
    const calls = await authenticated(t, () => Response.json(attachment));
    const file = new File([payload], attachment.name);
    const id = await uploadFile(file);
    assert.equal(id, attachment.id);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /\/challenge-files$/);
    assert.equal(calls[0].method, 'POST');
    assert.deepEqual(calls[0].headers, { Authorization: 'Bearer fixture-session' });
    assert.deepEqual([...calls[0].body.keys()], ['file']);
    assert.equal(calls[0].body.get('file').name, file.name);
  });

  it('uses challenge metadata before boot, and keeps links if older metadata fails', async (t) => {
    const calls = await authenticated(t, () => new Response('', { status: 404 }));
    assert.deepEqual(await getAttachments({ attachments: [attachment] }), [attachment]);
    assert.equal(calls.length, 0);
    const [file] = await getAttachments({ id: 'source', fileIds: [attachment.id] });
    assert.equal(file.id, attachment.id);
    assert.match(file.error, /no longer available/);
    assert.match(calls[0].url, /\/metadata\?challengeId=source$/);
    assert.deepEqual(await selectedAttachmentIds([{ ...file, using: true }]), [attachment.id]);
    assert.deepEqual(await selectedAttachmentIds([{ ...file, using: false }]), []);
    assert.equal(calls.length, 1);
  });

  it('checks metadata and downloads the original filename from the authenticated route', async (t) => {
    const calls = await authenticated(t, () => new Response(payload));
    const clicked = [];
    globalThis.window = { crypto: globalThis.crypto, setTimeout: (fn) => fn() };
    globalThis.document = {
      body: { appendChild() {} },
      createElement: () => ({ click() { clicked.push(this.download); }, remove() {} }),
    };
    t.after(() => { delete globalThis.document; delete globalThis.window; });
    await getFile(attachment, 'source');
    assert.match(calls[0].url, new RegExp('/challenge-files/' + attachment.id + '\\?challengeId=source$'));
    assert.equal(calls[0].headers.Authorization, 'Bearer fixture-session');
    await assert.rejects(getFile({ ...attachment, size: 15 }, 'source'), /incomplete/);
    await assert.rejects(getFile({ ...attachment, sha256: '0'.repeat(64) }, 'source'), /checksum/);
    assert.deepEqual(clicked, [attachment.name]);
  });

  it('rejects oversized or conflicting additions and never links files before the list loads', async () => {
    await assert.rejects(selectedAttachmentIds(null), /load/);
    const file = new File([payload], attachment.name);
    await assert.rejects(selectedAttachmentIds([{ ...attachment, using: true }], file), /same name/);
    await assert.rejects(uploadFile({ name: 'over.bin', size: 16 * 1024 * 1024 + 1 }), /16 MiB/);
    await assert.rejects(uploadFile(new File([], 'empty')), /nonempty/);
  });

  it('does not fetch file bytes when signed out', async (t) => {
    t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected file request'));
    await assert.rejects(getFile(attachment, 'source'), /Sign in/);
  });
});
