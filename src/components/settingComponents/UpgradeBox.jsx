import { useState } from 'react';
import { ArrowRight, BookOpen, Crown, Monitor, PanelsTopLeft, ShieldCheck } from 'lucide-react';
import { BILLING_PORTAL, openProCheckout } from '@/utils/proCheckout';
import s from './ProPlan.module.css';

export const prices = { PRO_MONTHLY: '$5 / month', PRO_YEARLY: '$55 / year' };

const benefits = [
  [Monitor, 'Exclusive desktop labs', 'Practice with Wireshark and other tools in your browser.'],
  [PanelsTopLeft, 'Up to 3 terminal sessions at once', 'Keep your work running longer while you switch tasks.'],
  [BookOpen, 'Every learning path', 'Unlock all Premium lessons and unlimited AI exercises.'],
];

export default function UpgradeBox({ trialEligible, verified, lesson }) {
  const [type, setType] = useState('PRO_MONTHLY');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const yearly = type === 'PRO_YEARLY';

  async function checkout() {
    if (busy || !verified) return;
    setBusy(true);
    setError('');
    try {
      await openProCheckout(type, lesson, trialEligible);
    } catch (err) {
      setBusy(false);
      if (err.code === 'BILLING_PENDING') {
        setError(<>You already have a subscription. <a href={BILLING_PORTAL} className="underline">Review it in Stripe</a></>);
        return;
      }
      setError(
        err.code === 'TRIAL_UNAVAILABLE'
          ? 'Your free trial is no longer available. Refresh to check your plan.'
          : err.code === 'ALREADY_PREMIUM'
            ? 'You already have Pro. Refresh to see your plan.'
            : 'We couldn’t open Stripe Checkout. Please try again.',
      );
    }
  }

  return (
    <section className={s.offer} aria-label="CTFGuide Pro">
      <div className={s.features}>
        <h2 className={s.name}><Crown size={22} aria-hidden /> CTFGuide Pro</h2>
        <ul>
          {benefits.map(([Icon, title, detail]) => (
            <li key={title}>
              <Icon size={18} aria-hidden />
              <div><strong>{title}</strong><p>{detail}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.purchase}>
        <div role="group" aria-label="Billing interval" className={s.toggle}>
          {Object.keys(prices).map((plan) => (
            <button type="button" key={plan} aria-pressed={plan === type} disabled={busy} onClick={() => setType(plan)}>
              {plan === 'PRO_MONTHLY' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p className={s.price}>
            {trialEligible ? '$0 today' : yearly ? '$55' : '$5'}
            {!trialEligible && <span> / {yearly ? 'year' : 'month'}</span>}
          </p>
          <p className={s.renewal}>
            {trialEligible ? `Free for 2 days, then ${prices[type]}` : `Billed ${yearly ? 'yearly' : 'monthly'} in USD`}
          </p>
          <p className={s.terms} id="renewal-terms">
            {trialEligible
              ? 'Card required. Renews automatically. Cancel in Billing before the trial ends to avoid a charge.'
              : 'Renews automatically. You can cancel anytime in Billing.'}
          </p>
        </div>
        <button type="button" className={s.action} aria-describedby="renewal-terms" disabled={!verified || busy} onClick={checkout}>
          {busy ? 'Opening Stripe…' : trialEligible ? 'Start 2-day free trial' : 'Upgrade to Pro'}
          {!busy && <ArrowRight size={17} aria-hidden />}
        </button>
        {error && <p className={s.error} role="alert">{error}</p>}
        {verified ? (
          <span className={s.secure}><ShieldCheck size={14} aria-hidden /> Secure checkout with Stripe</span>
        ) : (
          <p className={s.error} role="alert">Couldn’t verify your plan. <button type="button" onClick={() => location.reload()}>Refresh</button></p>
        )}
      </div>
    </section>
  );
}
