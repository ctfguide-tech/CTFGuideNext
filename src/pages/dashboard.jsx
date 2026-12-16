import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import ChallengeCard from '@/components/profile/ChallengeCard';
import { SolveStreak } from '@/components/dashboard/SolveStreak';
import OnboardingModal from '@/components/modals/OnboardingModal';
import { useDashboardData } from '@/components/extracted/shard-09/useDashboardData';
import { DashboardOnboardingTasks } from '@/components/extracted/shard-09/DashboardOnboardingTasks';
import { DashboardSidebar } from '@/components/extracted/shard-09/DashboardSidebar';

function ChallengeSection({ title, items }) {
  return (
    <section className="min-w-0 p-4">
      <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {items ? items.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} className="min-w-0" />
        )) : (
          <>
            <ChallengeCard />
            <ChallengeCard />
          </>
        )}
        {items?.length === 0 && (
          <p className="text-sm text-neutral-400">No challenges to show right now.</p>
        )}
      </div>
    </section>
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
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>
      <div className="flex min-h-screen flex-col">
        <StandardNav />
        <DashboardHeader account={account ?? null} />
        <main className="mx-auto mt-4 flex w-full max-w-7xl flex-1 flex-col items-start text-neutral-50 md:mt-8 lg:flex-row">
          <div className="w-full min-w-0">
            <div className="p-4">
              <SolveStreak streak={streak} retry={retry} />
            </div>
            <DashboardOnboardingTasks account={account} streak={streak} />
            <ChallengeSection title="Recommended Challenges" items={recommended} />
            <ChallengeSection title="Popular Challenges" items={popular} />
          </div>
          <DashboardSidebar activities={activities} role={account?.role} />
        </main>
        <Footer />
      </div>
      <OnboardingModal isOpen={isOnboardingOpen} onClose={completeOnboarding} />
    </>
  );
}
