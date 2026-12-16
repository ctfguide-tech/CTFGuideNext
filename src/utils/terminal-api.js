function getTermBaseUrl() {
  const raw =
    process.env.NEXT_PUBLIC_TERMINAL_GATEWAY_URL ||
    process.env.NEXT_PUBLIC_TERM_URL ||
    process.env.NEXT_PUBLIC_DOCKET_URL ||
    'http://localhost:3002';
  return raw.replace(/\/+$/, '');
}

async function termRequest(path, method = 'GET', token, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };
  if (body !== null && method !== 'GET' && method !== 'DELETE') {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${getTermBaseUrl()}${path}`, options);
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(errText || `Terminal API error (${response.status})`);
  }
  return response.json();
}

export async function createSession(challengeId = 'playground', token) {
  try {
    return await termRequest('/api/v1/sessions', 'POST', token, {
      challengeId: challengeId || 'playground',
    });
  } catch (err) {
    console.error('Failed to create terminal session:', err);
    return null;
  }
}

export async function getActiveSession(challengeId, token) {
  try {
    const qs = challengeId ? `?challengeId=${encodeURIComponent(challengeId)}` : '';
    const data = await termRequest(`/api/v1/sessions/current${qs}`, 'GET', token);
    if (!data || (!data.active && !data.url)) return null;
    return data;
  } catch (err) {
    console.error('Failed to fetch active terminal session:', err);
    return null;
  }
}

export async function getSession(sessionId, token) {
  try {
    return await termRequest(`/api/v1/sessions/${encodeURIComponent(sessionId)}`, 'GET', token);
  } catch (err) {
    console.error('Failed to refresh terminal session:', err);
    return null;
  }
}

export async function restartSession(sessionId, token) {
  try {
    return await termRequest(
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/restart`,
      'POST',
      token,
      {}
    );
  } catch (err) {
    console.error('Failed to restart terminal session:', err);
    return null;
  }
}

export async function extendSession(sessionId, token) {
  try {
    return await termRequest(
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/extend`,
      'POST',
      token,
      {}
    );
  } catch (err) {
    console.error('Failed to extend terminal session:', err);
    return null;
  }
}

export async function terminateSession(sessionId, token) {
  try {
    return await termRequest(
      `/api/v1/sessions/${encodeURIComponent(sessionId)}`,
      'DELETE',
      token
    );
  } catch (err) {
    console.error('Failed to terminate terminal session:', err);
    return null;
  }
}

export async function buildDocketTerminal(challengeId, jwt) {
  return createSession(challengeId || 'playground', jwt);
}

export async function buildTerminal(challenge, token) {
  const data = await createSession(challenge?.id || 'playground', token);
  if (!data) return [false, null, null];
  return [true, String(data.sessionId || ''), data.fileIDs || ''];
}

export async function getStatus(sessionId, jwt) {
  const data = await getSession(sessionId, jwt);
  if (!data) return [null, false];
  return [data, data.status === 'running'];
}

export async function checkUserTerminal(token, challengeId) {
  return getActiveSession(challengeId, token);
}

const api = {
  createSession,
  getActiveSession,
  getSession,
  restartSession,
  extendSession,
  terminateSession,
  buildDocketTerminal,
  buildTerminal,
  getStatus,
  checkUserTerminal,
};

export default api;
