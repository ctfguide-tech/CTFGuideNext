import { fetchJson } from '@/utils/request';

export const BILLING_PORTAL = 'https://billing.stripe.com/p/login/28o4i86t419hh1K3cc';

const LESSON_KEY = 'ctfguide.checkout.lesson';

export function lessonSlug(value) {
  return typeof value === 'string' &&
    value.length <= 120 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? value
    : '';
}

export function savedCheckoutLesson() {
  try {
    return lessonSlug(window.sessionStorage.getItem(LESSON_KEY));
  } catch {
    return '';
  }
}

export function saveCheckoutLesson(slug) {
  try {
    const lesson = lessonSlug(slug);
    if (lesson) window.sessionStorage.setItem(LESSON_KEY, lesson);
    else window.sessionStorage.removeItem(LESSON_KEY);
  } catch {
    // Storage can be disabled. Checkout still works without a return shortcut.
  }
}

export async function openProCheckout(subType, lesson, trial = false) {
  if (!['PRO_MONTHLY', 'PRO_YEARLY'].includes(subType))
    throw new Error('Invalid Pro plan');
  const { ok, data } = await fetchJson(
    `${process.env.NEXT_PUBLIC_API_URL}/payments/stripe/create-checkout-session`,
    {
      method: 'POST',
      includeAuth: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subType,
        trial,
        quantity: 1,
        operation: 'subscription',
        data: {},
      }),
    },
  );
  if (['TRIAL_UNAVAILABLE', 'ALREADY_PREMIUM', 'BILLING_PENDING'].includes(data?.code)) {
    const error = new Error('Refresh your billing details');
    error.code = data.code;
    throw error;
  }
  // Older servers might ignore a trial request and return a paid session.
  if (!ok || typeof data?.url !== 'string' || (trial && data.trialDays !== 2))
    throw new Error('Missing checkout session');
  const checkout = new URL(data.url);
  if (
    checkout.protocol !== 'https:' ||
    checkout.host !== 'checkout.stripe.com' ||
    checkout.username ||
    checkout.password
  ) {
    throw new Error('Invalid checkout URL');
  }

  saveCheckoutLesson(lesson);
  window.location.assign(checkout.href);
}
