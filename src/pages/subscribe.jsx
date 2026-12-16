import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { openProCheckout } from '@/utils/proCheckout';
import { useProPlan } from '@/utils/useProPlan';
import s from '@/components/learn/academy/Learn.module.css';

const plans = [
  { type: 'PRO_MONTHLY', label: 'Monthly', price: '$5', interval: 'month' },
  { type: 'PRO_YEARLY', label: 'Yearly', price: '$55', interval: 'year' },
];

export default function Subscribe() {
  const [loading, setLoading] = useState('');
  const [error, setError] = useState('');
  const { plan } = useProPlan();

  async function subscribe(type) {
    setLoading(type);
    setError('');
    try {
      await openProCheckout(type);
    } catch {
      setError('We couldn’t open checkout. Please try again.');
    } finally {
      setLoading('');
    }
  }

  return (
    <div className={s.shell}>
      <Head>
        <title>CTFGuide Pro | Subscribe</title>
      </Head>
      <StandardNav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 text-white">
        <h1 className="text-3xl font-bold tracking-tight">CTFGuide Pro</h1>
        <p className="mt-2 text-base text-neutral-300">
          Both plans include CTFGuide Premium. Choose how often you’d like to
          pay.
        </p>
        <ul className="my-7 grid gap-3 text-neutral-200">
          {[
            'All Premium modules and learning paths',
            'Unlimited AI exercises and challenge hints',
            'Up to three simultaneous terminals and longer sessions',
            'Custom profile banner and Pro badge',
          ].map((feature) => (
            <li className="flex items-center gap-3" key={feature}>
              <Check size={17} className="text-emerald-300" aria-hidden />{' '}
              {feature}
            </li>
          ))}
        </ul>
        {plan && plan !== 'USER' ? (
          <p className="my-6">Your account already includes Premium.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {plans.map(({ type, label, price, interval }) => (
              <section
                key={type}
                className="rounded-2xl border border-neutral-700 bg-neutral-900 p-6"
              >
                <h2 className="text-lg font-medium">{label}</h2>
                <p className="mb-6 mt-3 text-neutral-300">
                  <strong className="text-3xl font-bold tracking-tight text-white">
                    {price}
                  </strong>{' '}
                  USD / {interval}
                </p>
                <button
                  type="button"
                  disabled={!!loading || plan !== 'USER'}
                  onClick={() => subscribe(type)}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-500 disabled:opacity-60"
                >
                  {loading === type
                    ? 'Opening checkout…'
                    : !plan
                      ? 'Checking plan…'
                      : 'Subscribe ' + label.toLowerCase()}
                  <ArrowRight size={16} aria-hidden />
                </button>
              </section>
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-red-300">
            {error}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-6 text-blue-300">
          <Link href="/settings/billing">Manage billing</Link>
          <Link href="/learn/modules">Explore learning paths</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
