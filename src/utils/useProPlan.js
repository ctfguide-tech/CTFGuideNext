import { useContext, useEffect, useState } from 'react';
import { Context } from '@/context';
import { fetchJson } from '@/utils/request';

const api = process.env.NEXT_PUBLIC_API_URL;
const pending = new Map();

// The navigation and page may mount together. Share only in-flight reads,
// never an old entitlement after a return from Checkout or an account change.
function readAccess(username, fresh) {
  if (!fresh && pending.has(username)) return pending.get(username);
  const request = fetchJson(`${api}/learning/access`, {
    includeAuth: true,
    cache: 'no-store',
  }).finally(() => {
    if (pending.get(username) === request) pending.delete(username);
  });
  pending.set(username, request);
  return request;
}

export function useProPlan({ enabled = true, confirming = false, sessionId } = {}) {
  const { role, username } = useContext(Context);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!enabled || !username) {
      setResult(null);
      return;
    }
    const controller = new AbortController();
    let timer;
    let generation = 0;

    async function check(attempt = 0) {
      const checkId = ++generation;
      clearTimeout(timer);
      let access;
      try {
        const { ok, data } = await readAccess(username, confirming);
        if (ok && typeof data?.isPremium === 'boolean') access = data;
      } catch {
        // A failed status request is not evidence of a completed payment.
      }
      if (controller.signal.aborted || checkId !== generation) return;
      setResult({ username, ...access });
      if (confirming && access?.isPremium) {
        window.dispatchEvent(new Event('ctfguide:pro-confirmed'));
      }
      // Checkout can return before Stripe delivers the subscription webhook.
      if (confirming && !access?.isPremium && attempt < 3) {
        timer = setTimeout(() => check(attempt + 1), 1500 * 2 ** attempt);
      } else if (access?.isPremium && access.premiumUntil) {
        const delay = Date.parse(access.premiumUntil) - Date.now();
        if (delay > 0 && delay < 2147483000) timer = setTimeout(check, delay + 500);
      }
    }

    async function start() {
      if (confirming && typeof sessionId === 'string' && /^cs_(test|live)_[A-Za-z0-9_]{1,180}$/.test(sessionId)) {
        try {
          await fetchJson(`${api}/payments/stripe/confirm`, {
            includeAuth: true,
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId }),
            signal: controller.signal,
          });
        } catch {
          // The signed webhook can still activate the plan.
        }
      }
      if (!controller.signal.aborted) check();
    }
    const refresh = () => { if (!document.hidden) check(); };
    start();
    document.addEventListener('visibilitychange', refresh);
    if (!confirming) window.addEventListener('ctfguide:pro-confirmed', refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('ctfguide:pro-confirmed', refresh);
    };
  }, [enabled, username, confirming, sessionId]);

  const current = enabled && username && result?.username === username ? result : null;
  const verified = typeof current?.isPremium === 'boolean';
  const premium = current?.isPremium === true;
  const trialEligible = current?.trialEligible === true && verified && !premium;
  let plan = '';
  if (current && role) {
    if (role === 'ADMIN' || !verified) plan = role;
    else plan = premium ? 'PRO' : 'USER';
  }
  return { plan, premium, role, verified, trialEligible, username };
}
