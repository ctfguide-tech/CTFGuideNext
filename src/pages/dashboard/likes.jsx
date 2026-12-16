import Head from 'next/head';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { useEffect, useState } from 'react';
import { SideNavContent } from '@/components/dashboard/SideNavContents';
import { fetchJson } from '@/utils/request';

export default function Dashboard() {
  const [likes, setLikes] = useState([]);
  const [username, setUsername] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      const likesUrl = typeof window !== 'undefined' ? localStorage.getItem('userLikesUrl') : null;
      const storedUsername = typeof window !== 'undefined' ? localStorage.getItem('username') : null;
      if (!cancelled && storedUsername) {
        setUsername(storedUsername);
      }
      if (!likesUrl) return;
      try {
        const result = await fetchJson(likesUrl, { signal: controller.signal });
        if (!cancelled && result.ok && Array.isArray(result.data)) {
          setLikes(result.data);
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          console.error('Failed to fetch liked challenges:', error);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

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
          <SideNavContent username={username} />

          <div className="flex-1 mt-5">
            <h1 className="mt-5 text-3xl text-white">My Likes</h1>

            {likes.length === 0 && (
              <div className="mt-3">
                <h1 className="rounded-sm border border-white/10 bg-neutral-800/50 px-6 py-3 text-lg text-white">
                  🤔 Hmm, looks like you haven&apos;t liked a challenge yet!
                </h1>
              </div>
            )}

            <div className="mt-5 flex flex-col">
              {likes.map((like) => (
                <div key={like.challenge?.id || like.id}>
                  <Link
                    href={`/challenges/${like.challenge.id}`}
                    className="align-center mb-4 flex rounded-sm border-l-4 border-blue-700 bg-[#212121] px-5 py-3 text-white hover:border-blue-800 hover:bg-[#262626]"
                  >
                    <h2 className="align-middcenterle text-xl font-semibold">
                      {like.challenge.title}
                    </h2>

                    <div className="align-center ml-auto flex">
                      <div className="rounded-md bg-blue-700 px-3 py-1">
                        <p>{like.challenge.category.join(', ')}</p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
