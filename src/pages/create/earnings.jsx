import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import request from '@/utils/request';
import { formatUtcNumericDate } from '@/utils/formatters';

const EarningsChart = dynamic(
  () => import('@/components/extracted/shard-07/EarningsChart'),
  { ssr: false }
);

const SUMMARY_CARDS = [
  { key: 'totalEarnings', label: 'Total Earnings' },
  { key: 'pendingPayout', label: 'Pending Payout' },
  { key: 'lastPayout', label: 'Last Payout' },
];

export default function Earnings() {
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    pendingPayout: 0,
    lastPayout: 0,
    nextPayoutDate: null,
  });
  const [earningsHistory, setEarningsHistory] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchEarnings = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account/earnings`,
          'GET',
          null
        );
        if (!cancelled && response && Object.keys(response).length > 0) {
          setEarnings(response);
        }
      } catch (error) {
        console.error('Failed to fetch earnings:', error);
      }
    };

    const fetchEarningsHistory = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account/earnings/history`,
          'GET',
          null
        );
        if (!cancelled) {
          setEarningsHistory(Array.isArray(response) ? response : []);
        }
      } catch (error) {
        console.error('Failed to fetch earnings history:', error);
        if (!cancelled) {
          setEarningsHistory([]);
        }
      }
    };

    fetchEarnings();
    fetchEarningsHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  const updatePaymentDetails = async () => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/payments/stripe/create-account-link`,
        'POST'
      );

      if (response?.url) {
        window.location.href = response.url;
      } else {
        throw new Error('No account link URL received');
      }
    } catch (error) {
      console.error('Failed to update payment details:', error);
    }
  };

  return (
    <>
      <Head>
        <title>Creator Earnings - CTFGuide</title>
      </Head>
      <StandardNav />
      <main className="min-h-screen bg-gradient-to-b from-neutral-900/50 via-neutral-900/30 to-neutral-800/20 backdrop-blur-xl">
        <div className="border-b border-[#232323] bg-[#161616]/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-8 h-16">
              <Link
                href="/create"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
              >
                Home
              </Link>
              <Link
                href="/create/compute"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
              >
                <i className="fas fa-server mr-2" aria-hidden="true" />
                Docker Containers{' '}
                <span className="text-xs px-1 ml-2 rounded bg-blue-900 text-white">
                  BETA
                </span>
              </Link>
              <Link
                href="/create/earnings"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-blue-500 text-white"
              >
                <i className="fas fa-wallet mr-2" aria-hidden="true" />
                Earnings
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="bg-[#161616]/80 backdrop-blur-xl rounded-2xl border border-[#232323] shadow-2xl p-8 mb-8 transition-colors duration-300 hover:border-[#2a2a2a]">
            <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
              <i className="fas fa-chart-line mr-3 text-blue-500" aria-hidden="true" />
              Earnings Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {SUMMARY_CARDS.map((card) => (
                <div
                  key={card.key}
                  className="bg-[#1c1c1c]/90 rounded-xl p-6 border border-[#2a2a2a] hover:border-blue-500/30 transition-colors duration-300 hover:shadow-lg hover:shadow-blue-500/5"
                >
                  <dt className="text-neutral-400 text-sm font-medium flex items-center">
                    <i className="fas fa-wallet mr-2 text-blue-500" aria-hidden="true" />
                    {card.label}
                  </dt>
                  <dd className="text-3xl font-semibold text-white mt-2">
                    ${Number(earnings?.[card.key] || 0).toFixed(2)}
                  </dd>
                </div>
              ))}
              <div className="bg-[#1c1c1c]/90 rounded-xl p-6 border border-[#2a2a2a] hover:border-blue-500/30 transition-colors duration-300 hover:shadow-lg hover:shadow-blue-500/5">
                <dt className="text-neutral-400 text-sm font-medium flex items-center">
                  <i className="fas fa-wallet mr-2 text-blue-500" aria-hidden="true" />
                  Next Payout Date
                </dt>
                <dd className="text-3xl font-semibold text-white mt-2">
                  {formatUtcNumericDate(earnings?.nextPayoutDate, 'N/A')}
                </dd>
              </div>
            </div>
          </div>

          <div className="bg-[#161616]/80 backdrop-blur-xl rounded-2xl border border-[#232323] shadow-2xl p-8 mb-8 transition-colors duration-300 hover:border-[#2a2a2a]">
            <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
              <i className="fas fa-chart-area mr-3 text-blue-500" aria-hidden="true" />
              Earnings History
            </h2>
            <div className="h-[400px]">
              {earningsHistory.length > 0 ? (
                <EarningsChart data={earningsHistory} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                  <i className="fas fa-chart-line text-4xl text-neutral-600" aria-hidden="true" />
                  <p className="text-neutral-400">No earnings history available yet</p>
                  <p className="text-sm text-neutral-500">
                    Start creating content to earn rewards
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#161616]/80 backdrop-blur-xl rounded-2xl border border-[#232323] shadow-2xl p-8 transition-colors duration-300 hover:border-[#2a2a2a]">
            <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
              <i className="fas fa-money-check-alt mr-3 text-blue-500" aria-hidden="true" />
              Payout Information
            </h2>
            <div className="space-y-6">
              <div className="bg-[#1c1c1c]/90 rounded-xl p-6 border border-[#2a2a2a] hover:border-blue-500/30 transition-colors duration-300 relative">
                <div className="absolute inset-0 bg-black/80 rounded-xl flex items-center justify-center">
                  <p className="text-white font-bold text-lg">
                    <i className="fas fa-exclamation-circle mr-2" aria-hidden="true" />
                    Not Eligible for Payments
                  </p>
                </div>

                <h3 className="text-lg font-medium text-white mb-4 flex items-center opacity-50">
                  <i className="fas fa-credit-card mr-2 text-blue-500" aria-hidden="true" />
                  Payment Method
                </h3>
                <p className="text-neutral-400 opacity-50">
                  Payments are processed via Stripe on the 1st of each month for balances over $50.
                </p>
                <button
                  type="button"
                  onClick={updatePaymentDetails}
                  className="mt-4 bg-neutral-600 text-white px-6 py-2 rounded-lg transition-colors duration-300 flex items-center opacity-50"
                  disabled
                >
                  <i className="fas fa-edit mr-2" aria-hidden="true" />
                  Update Payment Details
                </button>
              </div>

              <div className="bg-[#1c1c1c]/90 rounded-xl p-6 border border-[#2a2a2a] hover:border-blue-500/30 transition-colors duration-300">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                  <i className="fas fa-history mr-2 text-blue-500" aria-hidden="true" />
                  Payout History
                </h3>
                <p className="text-neutral-400">No payout history available yet</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
