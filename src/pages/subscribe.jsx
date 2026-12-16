import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import UpgradeBox from '@/components/settingComponents/UpgradeBox';
import { useProPlan } from '@/utils/useProPlan';
import s from '@/components/learn/academy/Learn.module.css';

export default function Subscribe() {
  const access = useProPlan();
  return (
    <div className={s.shell}>
      <Head><title>CTFGuide Pro | Subscribe</title></Head>
      <StandardNav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 text-white">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">
          {access.trialEligible ? 'Try Pro free for 2 days' : 'Your subscription'}
        </h1>
        {!access.plan ? <p role="status">Checking your plan…</p> : access.plan !== 'USER' ? (
          <p>Your account already includes Premium.</p>
        ) : (
          <UpgradeBox {...access} />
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
