import { useState } from 'react';
import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import ChallengeCard from '@/components/profile/ChallengeCard';
import OnboardingModal from '@/components/modals/OnboardingModal';
import { useDashboardData } from '@/components/extracted/shard-09/useDashboardData';
import { DashboardOnboardingTasks } from '@/components/extracted/shard-09/DashboardOnboardingTasks';
import { DashboardWeeklyProgress } from '@/components/extracted/shard-09/DashboardWeeklyProgress';
import { DashboardSidebar } from '@/components/extracted/shard-09/DashboardSidebar';
import { DashboardUpgradeModal } from '@/components/extracted/shard-09/DashboardUpgradeModal';

const RECOMMENDED_SKELETON_KEYS = ['rec-skel-1', 'rec-skel-2'];
const POPULAR_SKELETON_KEYS = ['pop-skel-1', 'pop-skel-2'];

function ChallengeSectionRow({ title, items, loading, skeletonKeys }) {
  return (
    <div className="flex flex-col md:flex-row lg:flex-col xl:flex-row justify-between gap-4 w-full">
      {!loading && items?.length > 0
        ? items.map((challenge) => (
            <ChallengeCard
              key={challenge.id || challenge.challengeId || challenge.title}
              challenge={challenge}
            />
          ))
        : skeletonKeys.map((key) => <ChallengeCard key={key} />)}
      <span className="sr-only">{title}</span>
    </div>
  );
}

export default function Dashboard() {
  const [isTasksHidden, setIsTasksHidden] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const {
    likes,
    objectives,
    activities,
    popular,
    loading,
    role,
    isOnboardingOpen,
    completeOnboarding,
    completedTasks,
    timeProgress,
  } = useDashboardData();

  return (
    <>
      <Head>
        <title>Dashboard - CTFGuide</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>

      <div className="flex flex-col min-h-screen">
        <StandardNav />
        <DashboardHeader />
        <main className="animate__animated animate__fadeIn">
          <div className="flex flex-col lg:flex-row md:mt-8 lg:mt-8 items-start mx-auto max-w-7xl text-neutral-50">
            <div className="w-full">
              <DashboardOnboardingTasks
                completedTasks={completedTasks}
                isHidden={isTasksHidden}
                onHide={() => setIsTasksHidden(true)}
              />

              <div className="w-full p-4">
                <DashboardWeeklyProgress timeProgress={timeProgress} />
                <h1 className="text-2xl mb-6 font-semibold">Recommended Challenges</h1>
                <ChallengeSectionRow
                  title="Recommended Challenges"
                  items={likes}
                  loading={loading}
                  skeletonKeys={RECOMMENDED_SKELETON_KEYS}
                />
              </div>

              <div className="w-full rounded-sm">
                <div className="w-full p-4">
                  <h1 className="text-2xl mb-3 font-semibold">Popular Challenges</h1>
                  <ChallengeSectionRow
                    title="Popular Challenges"
                    items={popular}
                    loading={loading}
                    skeletonKeys={POPULAR_SKELETON_KEYS}
                  />
                </div>
              </div>
            </div>

            <DashboardSidebar
              objectives={objectives}
              activities={activities}
              role={role}
              onOpenUpgradeModal={() => setShowUpgradeModal(true)}
            />
          </div>
        </main>
        <div className="flex w-full h-full grow basis-0" />
        <Footer />
      </div>

      <DashboardUpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
      <OnboardingModal isOpen={isOnboardingOpen} onClose={completeOnboarding} />
    </>
  );
}
