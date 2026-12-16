import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { Crown, Flag, Trophy, Zap } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { ChallengePicks } from '@/components/dashboard/ChallengePicks';
import { SolveStreak } from '@/components/dashboard/SolveStreak';
import OnboardingModal from '@/components/modals/OnboardingModal';
import { useDashboardData } from '@/components/extracted/shard-09/useDashboardData';
import { DashboardOnboardingTasks } from '@/components/extracted/shard-09/DashboardOnboardingTasks';
import { DashboardSidebar } from '@/components/extracted/shard-09/DashboardSidebar';

function PlayerSummary({ account, streak }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <h1 className="min-w-0">
        {account ? (
          <Link href={`/users/${encodeURIComponent(account.username)}`} className="group flex items-center gap-3">
            {account.profileImage ? (
              <Image src={account.profileImage} width={44} height={44} unoptimized alt="" className="h-11 w-11 shrink-0 rounded-full bg-neutral-800 object-cover" />
            ) : (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-400/15 font-medium uppercase text-blue-200" aria-hidden="true">{account.username[0]}</span>
            )}
            <span className="min-w-0">
              <span className="block text-xs text-neutral-400">Welcome back</span>
              <span className="flex items-center gap-2 text-xl font-[600] leading-snug">
                <span className="truncate group-hover:underline">{account.username}</span>
                {account.role === 'PRO' && <Crown size={18} aria-label="Pro" className="shrink-0 text-amber-300" />}
                {account.role === 'ADMIN' && <span className="text-xs text-blue-300">Admin</span>}
              </span>
            </span>
          </Link>
        ) : (
          <span className="text-xl font-[600] leading-[44px]">Dashboard</span>
        )}
      </h1>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-300 sm:gap-x-7">
        {streak && (
          <span className="inline-flex items-center gap-1.5">
            <Flag size={16} className="text-emerald-300" aria-hidden="true" />
            <strong className="font-[600] text-white">{streak.totalSolves.toLocaleString()}</strong> solved
          </span>
        )}
        {Number.isFinite(account?.points) && (
          <span className="inline-flex items-center gap-1.5">
            <Zap size={17} className="text-blue-300" aria-hidden="true" />
            <strong className="font-[600] text-white">{account.points.toLocaleString()}</strong> points
          </span>
        )}
        <Link href="/leaderboards" className="inline-flex items-center gap-1.5 hover:underline">
          <Trophy size={16} className="text-amber-300" aria-hidden="true" />
          {Number.isInteger(account?.rank) ? `Rank #${account.rank.toLocaleString()}` : 'Leaderboard'}
        </Link>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const {
    recommended, popular, account, activities, streak, retry,
    isOnboardingOpen, completeOnboarding,
  } = useDashboardData();

  return (
    <>
      <Head>
        <title>Dashboard | CTFGuide</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <StandardNav />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 text-neutral-50 sm:px-6 sm:py-8">
          <PlayerSummary account={account} streak={streak} />
          <div className="mt-6">
            <SolveStreak streak={streak} retry={retry} />
          </div>
          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,29%)]">
            <div className="flex min-w-0 flex-col gap-8">
              <DashboardOnboardingTasks account={account} streak={streak} />
              <ChallengePicks title="Recommended for you" items={recommended} showBrowse />
              <ChallengePicks title="Popular challenges" items={popular} />
            </div>
            <DashboardSidebar activities={activities} role={account?.role} />
          </div>
        </main>
        <Footer />
      </div>
      <OnboardingModal isOpen={isOnboardingOpen} onClose={completeOnboarding} />
    </>
  );
}
