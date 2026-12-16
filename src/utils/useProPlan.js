import { useContext, useEffect, useState } from 'react';
import { Context } from '@/context';
import { fetchJson } from '@/utils/request';

export function useProPlan({ enabled = true, confirming = false } = {}) {
  const { role, username } = useContext(Context);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!enabled || !username) return;
    const controller = new AbortController();
    let timer;

    async function check(attempt) {
      let premium;
      try {
        const { ok, data } = await fetchJson(
          `${process.env.NEXT_PUBLIC_API_URL}/learning/access`,
          {
            includeAuth: true,
            cache: 'no-store',
            signal: controller.signal,
          },
        );
        if (ok && typeof data?.isPremium === 'boolean')
          premium = data.isPremium;
      } catch {
        // A failed status request is not evidence of a completed payment.
      }
      if (controller.signal.aborted) return;
      setResult({ username, premium });
      // Stripe can return to this tab before the subscription webhook arrives.
      if (confirming && !premium && attempt < 3) {
        timer = setTimeout(() => check(attempt + 1), 1500 * 2 ** attempt);
      }
    }

    check(0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [enabled, username, confirming]);

  const checked = Boolean(result && username && result.username === username);
  const premium = checked && result.premium === true;
  // A stored role can lag a renewal or expiry. Prefer the server's current
  // entitlement and never use the return query to grant access.
  let plan = '';
  if (checked && role) {
    if (role === 'ADMIN') plan = role;
    else if (typeof result.premium === 'boolean')
      plan = premium ? 'PRO' : 'USER';
    else plan = role;
  }
  return { plan, premium, role };
}
