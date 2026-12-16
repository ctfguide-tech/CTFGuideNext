import { useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import { ArrowUpRight, CircleCheck, Crown, Layers } from 'lucide-react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { BILLING_PORTAL, lessonSlug, savedCheckoutLesson, saveCheckoutLesson } from '@/utils/proCheckout';
import { useProPlan } from '@/utils/useProPlan';
import { fetchJson } from '@/utils/request';
import { SettingsLayout, SettingsLoading } from '@/components/settingComponents/SettingsLayout';
import UpgradeBox, { prices } from '@/components/settingComponents/UpgradeBox';
import styles from '@/components/settingComponents/Settings.module.css';

const billing = `${process.env.NEXT_PUBLIC_API_URL}/payments/stripe`;

function localDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(value));
}

function Subscription({ verified, premium }) {
  const [subscription, setSubscription] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const [cancel, setCancel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!verified || !premium) return;
    const controller = new AbortController();
    fetchJson(`${billing}/subscription`, {
      includeAuth: true, cache: 'no-store', signal: controller.signal,
    }).then(({ ok, data }) => {
      if (controller.signal.aborted) return;
      if (ok) setSubscription(data?.subscription);
      else setUnavailable(true);
    }).catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    return () => controller.abort();
  }, [verified, premium]);

  async function cancelTrial() {
    setCancel('saving');
    setError('');
    try {
      const { ok, data } = await fetchJson(`${billing}/cancel-trial`, {
        includeAuth: true, method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true }),
      });
      if (!ok || !data?.subscription?.cancelAtPeriodEnd) throw new Error();
      setSubscription(data.subscription);
    } catch {
      setError('We couldn’t confirm cancellation. Check your subscription in Stripe or try again.');
    } finally {
      setCancel('');
    }
  }

  const trial = subscription?.status === 'trialing';
  const end = subscription?.endsAt && localDate(subscription.endsAt);
  const canceled = subscription?.cancelAtPeriodEnd;
  return (
    <section className={`${styles.panel} p-5 sm:p-7`}>
      <h3 className="flex items-center gap-2 text-lg font-semibold">
        <Crown size={20} className="text-amber-300" aria-hidden />
        {premium ? trial ? 'Pro trial' : 'CTFGuide Pro' : 'Stripe billing portal'}
      </h3>
      <div aria-live="polite" className="mt-2 text-neutral-300">
        {subscription ? (
          canceled ? (
            <p>{trial ? 'Your trial' : 'Pro access'} ends on {end}. {trial && 'You won’t be charged.'}</p>
          ) : trial ? (
            <p>Your trial ends on <strong className="text-white">{end}</strong>. Pro then renews at {prices[subscription.plan]}. Cancel before then to avoid a charge.</p>
          ) : <p>{prices[subscription.plan]} · Renews on {end}</p>
        ) : unavailable || !verified ? (
          <p>Open Stripe to check your renewal date or cancel your plan.</p>
        ) : <p>Your account includes all Premium lessons and up to 3 simultaneous terminal sessions.</p>}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <a href={BILLING_PORTAL} className={styles.secondary}>
          Manage subscription <ArrowUpRight size={16} aria-hidden />
        </a>
        {trial && !canceled && !cancel && (
          <button type="button" className="py-2 text-rose-300 hover:underline" onClick={() => setCancel('confirm')}>
            Cancel trial
          </button>
        )}
      </div>
      {cancel && (
        <div className="mt-5 border-t border-white/10 pt-5">
          <p>Cancel your trial? You’ll keep Pro until {end}, then return to Standard for free.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={styles.secondary} disabled={cancel === 'saving'} onClick={() => setCancel('')}>Keep trial</button>
            <button type="button" className="rounded-lg bg-rose-200 px-4 py-2 font-semibold text-rose-950" disabled={cancel === 'saving'} onClick={cancelTrial}>
              {cancel === 'saving' ? 'Canceling…' : 'Confirm cancellation'}
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-red-300">{error}</p>}
    </section>
  );
}

function SubscribeDialog({ premium, lesson }) {
  const router = useRouter();
  function close() {
    const query = { ...router.query };
    delete query.payment;
    delete query.session_id;
    if (lesson) query.lesson = lesson;
    saveCheckoutLesson('');
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  }
  return (
    <Dialog open onClose={close} className={`${styles.dialog} fixed inset-0 z-50`}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <Dialog.Panel className={`${styles.panel} w-full max-w-sm p-6 text-center sm:p-8`}>
            {premium && <CircleCheck size={38} className="mx-auto mb-4 text-emerald-300" aria-hidden />}
            <Dialog.Title className="text-2xl font-semibold tracking-tight">
              {premium ? 'Welcome to CTFGuide Pro' : 'Confirming your upgrade'}
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-neutral-300">
              {premium
                ? 'You can now use exclusive desktop labs and run up to 3 terminal sessions at once. Review your renewal details in Billing.'
                : 'We’re checking your subscription. If your lesson is still locked, refresh Billing in a moment.'}
            </Dialog.Description>
            {lesson && premium && (
              <Link href={`/learn/lessons/${lesson}`} onClick={() => saveCheckoutLesson('')} className={`${styles.primary} mt-6 w-full`}>
                Return to lesson
              </Link>
            )}
            <button type="button" onClick={close} className={`${lesson && premium ? styles.secondary + ' mt-2' : styles.primary + ' mt-6'} w-full`}>Close</button>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}

export default function Billing() {
  const router = useRouter();
  const confirming = router.query.payment === 'true';
  const access = useProPlan({ confirming, sessionId: router.query.session_id });
  const { premium, plan, username } = access;
  const [savedLesson, setSavedLesson] = useState('');

  useEffect(() => {
    if (confirming) setSavedLesson(savedCheckoutLesson());
  }, [confirming]);

  const lesson = lessonSlug(router.query.lesson) || (confirming ? savedLesson : '');

  return (
    <SettingsLayout section="billing">
      <div className="mb-6">
        <h2 className={styles.heading}>Billing</h2>
        <p className={`${styles.subtitle} hidden sm:block`}>Manage your plan and payment details.</p>
        {lesson && (
          <Link href={`/learn/lessons/${lesson}`} className="mt-3 inline-flex items-center gap-1 text-sm text-blue-300 hover:underline">
            Return to lesson <ArrowUpRight size={15} aria-hidden />
          </Link>
        )}
      </div>
      {!plan ? <SettingsLoading label="plan" /> : plan !== 'USER' ? (
        <Subscription key={username} {...access} />
      ) : confirming ? <p role="status">Checking your subscription…</p> : (
        <div className="flex flex-col gap-5">
          <div className={`${styles.panel} order-last sm:order-first flex flex-wrap items-center justify-between gap-2 px-5 py-4`}>
            <div className="flex items-center gap-2.5 font-medium"><Layers className="text-blue-300" size={18} aria-hidden /> Standard <span className="text-neutral-400">· Free</span></div>
            <span className="text-sm text-neutral-400">Current plan · 1 terminal at a time</span>
          </div>
          <UpgradeBox key={username} {...access} lesson={lesson} />
        </div>
      )}
      <Link href="/report?type=billing" className="mt-5 inline-flex items-center gap-1 text-sm text-blue-300 hover:underline">
        Get billing support <ArrowUpRight size={15} aria-hidden />
      </Link>
      {confirming && <SubscribeDialog premium={premium} lesson={lesson} />}
    </SettingsLayout>
  );
}
