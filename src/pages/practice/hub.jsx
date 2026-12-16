import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { PracticeNav } from '@/components/practice/PracticeNav';
import { GettingStartedGrid } from '@/components/shared/GettingStartedGrid';
import { useEffect, useState } from 'react';
import { MagnifyingGlassCircleIcon, RocketLaunchIcon, ArrowRightIcon } from '@heroicons/react/20/solid';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default function Practice() {
  const [stats, setStats] = useState([
    { id: 1, name: '...', value: '...' },
    { id: 2, name: '...', value: '...' },
    { id: 3, name: '...', value: '...' },
  ]);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboardStats() {
      try {
        const data = await request(`${baseUrl}/stats/dashboard`, 'GET', null);
        if (cancelled || !data) return;
        setStats([
          {
            id: 1,
            name: 'Challenges Solved',
            value: data.solved,
          },
          {
            id: 2,
            name: 'Challenges Viewed',
            value: data.viewed,
          },
          {
            id: 3,
            name: 'Total Attempts',
            value: data.submissions,
          },
        ]);
      } catch (err) {
        console.log(err);
      }
    }

    loadDashboardStats();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Head>
        <title>Hub - CTFGuide</title>
        <meta name="description" content="Practice Problems" />
      </Head>
      <StandardNav />
      <main>
        <div>
          <div className="w-full border-l border-neutral-800 px-8">
            <div className="mx-auto">
              <div className="mx-auto mt-6 max-w-7xl border-l-4 border-yellow-400 bg-neutral-800/50 px-6 py-2 text-white">
                <h1 className="text-xl font-semibold">
                  <i className="fas fa-exclamation-triangle" aria-hidden="true" /> Deprecation Notice
                </h1>
                <p>
                  This page (the Hub) is being removed in the next update. You&apos;ll be able to
                  find insights on your dashboard instead.
                </p>
              </div>

              <div className="mt-4 rounded-lg lg:min-w-0 lg:flex-1">
                <div className="mx-auto max-w-7xl">
                  <div className="relative isolate overflow-hidden rounded-lg bg-neutral-900 py-14 shadow-2xl ring-1 ring-white/10 sm:py-12">
                    <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
                      <div
                        className="absolute -bottom-8 -left-96 -z-10 transform-gpu blur-3xl sm:-bottom-64 sm:-left-40 lg:-bottom-32 lg:left-8 xl:-left-10"
                        aria-hidden="true"
                      >
                        <div
                          className="aspect-[1266/975] w-[79.125rem] bg-gradient-to-tr from-[#081e75] to-[#0737f2] opacity-30"
                          style={{
                            clipPath:
                              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
                          }}
                        />
                      </div>
                      <div className="mx-auto max-w-6xl lg:mx-0 lg:max-w-3xl">
                        <h2 className="text-base font-semibold leading-8 text-blue-600">
                          PERFORMANCE OVERVIEW
                        </h2>
                        <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                          Practice makes perfect.
                        </p>
                        <p className="mt-4 text-lg leading-8 text-gray-300">
                          CTFGuide has a plethora of user uploaded challenges that can help you
                          improve specific skills. All challenges are vetted by the CTFGuide team to
                          ensure they are of high quality.
                        </p>
                      </div>
                      <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-10 text-white sm:grid-cols-2 sm:gap-y-16 lg:mx-0 lg:max-w-none lg:grid-cols-4">
                        {stats.map((stat) => (
                          <div
                            key={stat.id}
                            className="flex flex-col gap-y-3 border-l border-white/10 pl-6"
                          >
                            <dt className="text-sm leading-6">{stat.name}</dt>
                            <dd className="order-first text-3xl font-semibold tracking-tight">
                              {stat.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mx-auto grid max-w-7xl grid-cols-6 gap-x-4">
                <div className="col-span-1">
                  <PracticeNav />
                </div>
                <div className="col-span-5 mt-8 ml-4 rounded-md bg-neutral-900/50 px-8 shadow-2xl ring-1 ring-white/10">
                  <h2 className="mt-6 flex text-2xl tracking-tight text-gray-100">
                    Getting Started.
                    <RocketLaunchIcon className="mt-1 ml-2 hidden h-6 w-6 text-blue-500" aria-hidden="true" />
                  </h2>
                  <GettingStartedGrid />

                  <h2 className="mt-6 flex text-2xl tracking-tight text-gray-100">
                    Your Insights.
                    <MagnifyingGlassCircleIcon className="mt-1.5 ml-1.5 hidden h-5 w-5 text-white" aria-hidden="true" />
                  </h2>
                  <div>
                    <div className="mt-3 mb-4 w-full pb-4">
                      <div className="grid grid-cols-1 gap-x-10">
                        <div className="w-full flex-shrink-0 rounded-sm bg-neutral-800/50 px-5 py-4 font-semibold text-white backdrop-blur-lg hover:bg-neutral-800">
                          <h3 className="flex text-xl text-neutral-100">
                            Hmmm, looks like we have no insights for you yet...
                          </h3>
                          <p className="text-sm text-neutral-300">
                            CTFGuide can give you insights based on your past CTF solves. But, it
                            does require you to solve several problems first.
                          </p>
                          <Link
                            href="/practice/community"
                            className="mt-2 inline-flex items-center tracking-loose text-blue-500 hover:underline"
                          >
                            Let&apos;s get hacking
                            <ArrowRightIcon className="ml-1.5 mt-0.5 h-5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
