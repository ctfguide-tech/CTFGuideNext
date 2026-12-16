import { useContext } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Context } from '@/context';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { Avatar } from '@/components/profile/player/Shared';
import ChallengeCard from '@/components/profile/ChallengeCard';
import { SolveStreak } from '@/components/dashboard/SolveStreak';
import OnboardingModal from '@/components/modals/OnboardingModal';
import { useDashboardData } from '@/components/extracted/shard-09/useDashboardData';
import { DashboardOnboardingTasks } from '@/components/extracted/shard-09/DashboardOnboardingTasks';
import { DashboardSidebar } from '@/components/extracted/shard-09/DashboardSidebar';
import s from '@/components/dashboard/Dashboard.module.css';

function ProfileHeader({ account }) {
  const { username, profilePic, role } = useContext(Context);
  const user = account ?? { username, profileImage: profilePic, role };
  if (!user.username) return <h1 className={s.title}>Dashboard</h1>;
  return (
    <header>
      <Link className={s.identity} href={`/users/${encodeURIComponent(user.username)}`} aria-label={`${user.username} profile`}>
        <Avatar key={user.profileImage || user.username} user={user} size={56} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className={s.title}>{user.username}</h1>
            {user.role === 'ADMIN' && <span className={s.developer}>Developer</span>}
            {user.role === 'PRO' && <span className={s.pro}>Pro</span>}
          </div>
          {user.location && (
            <p className={s.location}><MapPin size={14} aria-hidden /><span className="truncate">{user.location}</span></p>
          )}
        </div>
        <span className={s.profileLink}><span className="hidden sm:inline">View profile</span><ArrowUpRight size={17} aria-hidden /></span>
      </Link>
    </header>
  );
}

function ChallengeSection({ title, items }) {
  return (
    <section>
      <h2 className={s.heading}>{title}</h2>
      <div className={s.cards}>
        {items ? items.map(challenge => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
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
        <main className={s.main}>
          <ProfileHeader account={account} />
          <div className={s.columns}>
            <div className={s.content}>
              <SolveStreak streak={streak} retry={retry} />
              <DashboardOnboardingTasks account={account} streak={streak} />
              <ChallengeSection title="Recommended Challenges" items={recommended} />
              <ChallengeSection title="Popular Challenges" items={popular} />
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
