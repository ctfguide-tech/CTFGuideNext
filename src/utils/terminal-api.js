function getTermBaseUrl() {
  const raw =
    process.env.NEXT_PUBLIC_TERMINAL_GATEWAY_URL ||
    process.env.NEXT_PUBLIC_TERM_URL ||
    process.env.NEXT_PUBLIC_DOCKET_URL ||
    'http://localhost:3002';
  return raw.replace(/\/+$/, '');
}

async function termRequest(path, method, token, body, signal) {
  if (!token) throw new Error('Sign in to use the terminal.');
  const response = await fetch(`${getTermBaseUrl()}/api/v1/sessions${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(
      typeof data?.error === 'string' ? data.error : 'Unable to reach the terminal service.'
    );
    error.status = response.status;
    if (response.status === 409 && data?.code === 'SESSION_LIMIT' && data.sessions?.length) {
      error.conflict = data;
    }
    throw error;
  }
  return data;
}

export const listSessions = (token) => termRequest('', 'GET', token);
export const getInfrastructure = (token, signal) =>
  termRequest('/infrastructure', 'GET', token, undefined, signal);
export const getSession = (id, token) => termRequest('/' + encodeURIComponent(id), 'GET', token);
export const restartSession = (id, token) =>
  termRequest('/' + encodeURIComponent(id) + '/restart', 'POST', token, {});
export const extendSession = (id, token) =>
  termRequest('/' + encodeURIComponent(id) + '/extend', 'POST', token, {});
export const terminateSession = (id, token) =>
  termRequest('/' + encodeURIComponent(id), 'DELETE', token);

export function createSession(challengeId, token, newSession = false, replaceSessionId) {
  return termRequest('', 'POST', token, {
    challengeId: challengeId || 'playground',
    ...(newSession && { newSession: true }),
    ...(replaceSessionId && { replaceSessionId }),
  });
}

// An old workspace can be opened for recovery, but never attach it silently when
// launching a challenge which needs freshly provisioned files.
export function findSession(sessions, challengeId) {
  return sessions.find((s) => !s.needsRestart && s.challengeId === challengeId);
}

export function sessionTitle(session) {
  if (session.challengeId === 'playground') return 'Playground';
  return session.challengeTitle || `Challenge ${session.challengeId.slice(0, 8)}`;
}

const api = {
  listSessions,
  createSession,
  getSession,
  restartSession,
  extendSession,
  terminateSession,
};

export default api;
