import Head from 'next/head';

import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SideNavContent } from '@/components/dashboard/SideNavContents';

export default function MyFriendsPage() {
  return (
    <>
      <Head>
        <title>Dashboard - CTFGuide</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>
      <StandardNav />
      <main>
        <DashboardHeader />

        <div className="mx-auto flex h-screen max-w-7xl">
          <SideNavContent />

          <div className="flex-1">
            <h1 className="mt-5 text-4xl text-white">My Friends</h1>
            <p className="text-white">Friends are coming soon.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
