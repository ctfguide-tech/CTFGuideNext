import { useEffect, useState } from 'react';
import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { Community } from '@/components/practice/community';
import request from '@/utils/request';
import s from '@/components/practice/Practice.module.css';

export default function Practice() {
  const [challenges, setChallenges] = useState();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    request(`${process.env.NEXT_PUBLIC_API_URL}/challenges`, 'GET', null, { signal }).then(res => {
      if (!signal.aborted) {
        setChallenges(Array.isArray(res?.result) ? res.result.filter(item => !item.private) : null);
      }
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>Practice | CTFGuide</title>
        <meta name="description" content="Practice Problems" />
      </Head>
      <StandardNav />
      <main className={s.main}>
        <Community challenges={challenges} retry={() => {
          setChallenges(undefined);
          setAttempt(n => n + 1);
        }} />
      </main>
      <Footer />
    </div>
  );
}
