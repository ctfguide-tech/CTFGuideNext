import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { useEffect, useState } from 'react';
import request from '@/utils/request';
import General from '@/components/settingComponents/generalPage';
import Sidebar from '@/components/settingComponents/sidebar';
import { useRouter } from 'next/router';
import Dropdown from '@/components/settingComponents/dropdown';

export default function Dashboard() {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const general = router.query.loc === 'general' || router.query.loc === undefined;

  useEffect(() => {
    if (router.query.loc !== 'preferences') return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function loadPreferences() {
      const prefs = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account/preferences`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (cancelled || !Array.isArray(prefs)) return;

      const friendNotif = document.getElementById('friend-notif');
      if (friendNotif && prefs[0]?.value === true) {
        friendNotif.checked = true;
      }

      const challengeNotif = document.getElementById('challenge-notif');
      if (challengeNotif && prefs[1]?.value === true) {
        challengeNotif.checked = true;
      }
    }

    loadPreferences();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.query.loc]);

  return (
    <>
      <Head>
        <title>User Settings</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>

      <StandardNav />

      <div className="mx-auto max-w-6xl md:flex">
        {isMobile ? <Dropdown tab="../settings" /> : <Sidebar />}
        {general && (
          <div id="general" className="">
            <General />
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}