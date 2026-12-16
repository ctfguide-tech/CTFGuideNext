import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { openProCheckout } from '@/utils/proCheckout';
import { PlanCard } from './FreeBox';
import styles from './Settings.module.css';

export default function UpgradeBox({ role, lesson }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function startCheckout() {
    setLoading(true);
    setError('');
    try {
      await openProCheckout('PRO_MONTHLY', lesson);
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
            onClick={startCheckout}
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
