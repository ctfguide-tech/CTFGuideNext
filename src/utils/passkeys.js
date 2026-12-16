import { useEffect, useState } from 'react';
import { browserSupportsWebAuthn } from '@simplewebauthn/browser';
import { fetchJson } from '@/utils/request';

export function usePasskeySupport() {
  const [supported, setSupported] = useState(null);
  useEffect(() => {
    setSupported(
      window.isSecureContext && browserSupportsWebAuthn() &&
      typeof navigator.credentials?.create === 'function' &&
      typeof navigator.credentials?.get === 'function',
    );
  }, []);
  return supported;
}

export async function passkeyRequest(path, { method = 'POST', body, signal } = {}) {
  const { ok, data } = await fetchJson(
    `${process.env.NEXT_PUBLIC_API_URL}/account/passkeys${path}`,
    {
      method,
      signal,
      cache: 'no-store',
      includeAuth: !path.startsWith('/login/'),
      ...(body && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    },
  );
  if (!ok || !data || data.success === false) {
    const error = new Error('Passkey request failed');
    error.feedback = typeof data?.error === 'string' ? data.error : '';
    error.verification = data?.verification;
    throw error;
  }
  return data;
}

export function passkeyError(error) {
  if (error.feedback) return error.feedback;
  switch (error.name) {
    case 'AbortError':
    case 'NotAllowedError':
      return 'Passkey request canceled or timed out. Try again when you’re ready.';
    case 'InvalidStateError':
      return 'This device or password manager already has a passkey for your account.';
    case 'NotSupportedError':
    case 'ConstraintError':
      return 'Try a device or security key that supports passkeys and has a screen lock.';
    case 'SecurityError':
      return 'Passkeys aren’t available on this address. Open CTFGuide in a secure browser tab.';
    default:
      return 'Couldn’t complete the passkey request. Please try again.';
  }
}
