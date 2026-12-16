import { useContext } from 'react';
import Head from 'next/head';

import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SideNavContent } from '@/components/dashboard/SideNavContents';
import { Context } from '@/context';

export default function Dashboard() {
  const { username } = useContext(Context);

  return (
    <>
      <Head>
        <title>Dashboard - CTFGuide</title>
        <meta name="description" content="Cybersecurity made easy for everyone" />
      </Head>
      <StandardNav />
      <main>
        <DashboardHeader />

        <div className="mx-auto flex h-screen max-w-7xl ">
          {/* Sidebar */}
          <SideNavContent username={username} />

          {/* Main content area */}
          <div className="flex-1">
            <h1 className="mt-5 text-4xl text-white">Your Challenges</h1>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
