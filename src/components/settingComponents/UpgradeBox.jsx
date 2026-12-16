import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { ArrowRight } from 'lucide-react';
import request from '@/utils/request';
import { PlanCard } from './FreeBox';
import styles from './Settings.module.css';

export default function UpgradeBox({ role }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function redirectToCheckout() {
    setLoading(true);
    setError('');
    try {
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_APP_STRIPE_KEY);
      if (!stripe) throw new Error('Stripe unavailable');

      const session = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/payments/stripe/create-checkout-session`,
        'POST',
        { subType: 'PRO_MONTHLY', quantity: 1, operation: 'subscription', data: {} }
      );
      if (!session?.sessionId) throw new Error('Missing checkout session');

      const result = await stripe.redirectToCheckout({ sessionId: session.sessionId });
      if (result.error) throw result.error;
    } catch {
      setError('We couldn’t open checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PlanCard pro current={role === 'PRO'}>
      {role === 'USER' && (
        <>
          <button
            type="button"
            onClick={redirectToCheckout}
            disabled={loading}
            className={`${styles.primary} mt-6 w-full`}
          >
            {loading ? 'Opening checkout…' : 'Upgrade to Pro'}
            {!loading && <ArrowRight size={16} aria-hidden="true" />}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
        </>
      )}
    </PlanCard>
  );
}
