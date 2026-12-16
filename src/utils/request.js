const PUBLIC_PATHS = [
  '/',
  '/login',
  '/careers',
  '/register',
  '/onboarding',
  '/forgot-password',
  '/education',
  '/userrs',
  '/privacy-policy',
  '/404',
  '/terms-of-service',
  '/learn',
];

const CHALLENGE_PATH_REGEX =
  /^\/challenges\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/;

let memoryToken = '';
let pendingHydration = null;

export function getCookie() {
  return memoryToken;
}

export async function hydrateAuthSession() {
  if (memoryToken) return memoryToken;
  if (typeof window === 'undefined') return '';
  if (pendingHydration) return pendingHydration;

  pendingHydration = (async () => {
    try {
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'same-origin',
      });
      if (!response.ok) return '';
      const data = await response.json();
      if (data && typeof data.token === 'string' && data.token) {
        memoryToken = data.token;
        return data.token;
      }
      return '';
    } catch {
      return '';
    } finally {
      pendingHydration = null;
    }
  })();

  return pendingHydration;
}

export async function setAuthSession(token) {
  if (!token) return false;
  memoryToken = token;
  try {
    const response = await fetch('/api/auth/session', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function clearAuthSession() {
  memoryToken = '';
  pendingHydration = null;
  try {
    const response = await fetch('/api/auth/session', {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    return response.ok;
  } catch {
    return false;
  }
}

function redirectOnUnauthorized() {
  if (typeof window === 'undefined') return;
  const currentUrl = new URL(window.location.href);
  const path = currentUrl.pathname;
  const isChallengePage = CHALLENGE_PATH_REGEX.test(path);
  if (
    !PUBLIC_PATHS.includes(path) &&
    !path.startsWith('/learn/') &&
    !path.startsWith('/forgot-password') &&
    !isChallengePage
  ) {
    window.location.href = '/login';
  }
}

async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchJson(url, options = {}) {
  const { includeAuth = false, ...fetchOptions } = options;
  const headers = { ...(fetchOptions.headers || {}) };
  if (includeAuth && !headers.Authorization) {
    const token = await hydrateAuthSession();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    credentials: 'include',
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const errorData = await parseJsonSafely(response);
    return { ok: false, status: response.status, data: errorData };
  }

  const data = await parseJsonSafely(response);
  return { ok: true, status: response.status, data };
}

const request = async (url, reqMethod, body, options = {}) => {
  try {
    const method = String(reqMethod || '').toUpperCase();
    if (
      method !== 'GET' &&
      method !== 'DELETE' &&
      method !== 'POST' &&
      method !== 'PUT' &&
      method !== 'PATCH'
    ) {
      return null;
    }

    const token = (await hydrateAuthSession()) || getCookie();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    };

    const requestOptions = {
      method,
      headers,
      credentials: 'include',
      signal: options.signal,
    };

    if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
      requestOptions.body = JSON.stringify(body);
    }

    const response = await fetch(url, requestOptions);

    if (response.status === 401) {
      const errorData = await parseJsonSafely(response);
      if (errorData?.error) {
        redirectOnUnauthorized();
      }
      return null;
    }

    if (!response.ok) {
      return await parseJsonSafely(response);
    }

    return await parseJsonSafely(response);
  } catch (error) {
    if (error?.name !== 'AbortError') {
      console.log(error);
    }
    return null;
  }
};

export default request;
