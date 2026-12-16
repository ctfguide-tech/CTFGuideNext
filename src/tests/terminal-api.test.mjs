import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import api, { findSession, sessionTitle } from '../utils/terminal-api.js';

const prior = { sessionId: 'existing', challengeId: 'old-id', challengeTitle: 'Winter' };
const target = { sessionId: 'another', challengeId: 'target-id', challengeTitle: 'Spring' };

function recordRequests(t, responses) {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    requests.push({
      path: new URL(url).pathname,
      method: init.method,
      auth: init.headers.Authorization,
      body: init.body && JSON.parse(init.body),
    });
    const [status, data] = responses.shift();
    return Response.json(data, { status });
  });
  return requests;
}

describe('terminal session client', () => {
  it('surfaces a conflict without stopping or overwriting any workspace', async (t) => {
    const conflict = { code: 'SESSION_LIMIT', limit: 1, sessions: [prior] };
    const requests = recordRequests(t, [[409, conflict]]);
    await assert.rejects(api.createSession('target-id', 'token'), (error) => {
      assert.deepEqual(error.conflict, conflict);
      return true;
    });
    assert.deepEqual(requests, [{
      path: '/api/v1/sessions', method: 'POST', auth: 'Bearer token',
      body: { challengeId: 'target-id' },
    }]);
  });

  it('sends only the explicitly chosen session ID for a confirmed replacement', async (t) => {
    const requests = recordRequests(t, [[201, target]]);
    await api.createSession('target-id', 'token', false, prior.sessionId);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, 'POST');
    assert.deepEqual(requests[0].body, { challengeId: 'target-id', replaceSessionId: 'existing' });
  });

  it('lists and attaches sessions by ID, and asks for a distinct terminal only on New', async (t) => {
    const requests = recordRequests(t, [
      [200, { sessions: [prior, target], limit: 3, multiSession: true }],
      [200, target],
      [201, { ...target, sessionId: 'new' }],
      [200, { success: true }],
    ]);
    const catalog = await api.listSessions('token');
    assert.equal(findSession(catalog.sessions, 'target-id').sessionId, 'another');
    await api.getSession('another', 'token');
    await api.createSession('target-id', 'token', true);
    await api.terminateSession('existing', 'token');
    assert.deepEqual(requests.map((r) => [r.method, r.path]), [
      ['GET', '/api/v1/sessions'], ['GET', '/api/v1/sessions/another'],
      ['POST', '/api/v1/sessions'], ['DELETE', '/api/v1/sessions/existing'],
    ]);
    assert.deepEqual(requests[2].body, { challengeId: 'target-id', newSession: true });
  });

  it('does not silently resume an old challenge without its files', () => {
    const old = { ...prior, needsRestart: true };
    assert.equal(findSession([old], prior.challengeId), undefined);
    assert.equal(findSession([old, prior], prior.challengeId), prior);
    assert.equal(sessionTitle(old), 'Winter');
    assert.equal(sessionTitle({ challengeId: 'playground' }), 'Playground');
  });

  it('never sends a request without an authenticated session', async (t) => {
    const requests = recordRequests(t, []);
    await assert.rejects(api.createSession('target-id', ''), /Sign in/);
    assert.deepEqual(requests, []);
  });
});
