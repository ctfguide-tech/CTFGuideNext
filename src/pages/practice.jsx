import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { Community } from '@/components/practice/community';
import request from '@/utils/request';

export default function Practice() {
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const res = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled) return;

        const result = Array.isArray(res?.result) ? res.result : [];
        const publicChallenges = result.filter((challenge) => !challenge.private);
        setChallenges(publicChallenges);
      } catch (err) {
        if (!cancelled && err?.name !== 'AbortError') {
          console.log(err);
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
        <title>Practice - CTFGuide</title>
        <meta name="description" content="Practice Problems" />
      </Head>
      <div className="flex min-h-screen flex-col">
        <StandardNav />
        <main>
          <div className="mx-auto max-w-7xl">
            <div>
              <div className="w-full p-4 pt-8">
                <div className="mb-10 hidden">
                  <h1 className="text-3xl font-semibold text-white mb-2">Featured Sets</h1>

                  <div>
                    <h2 className="text-lg uppercase mb-1 text-neutral-400">Competition Sets</h2>

                    <div className="grid grid-cols-4 gap-x-4">
                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4"
                          src="https://avatars.githubusercontent.com/u/5315773?s=280&v=4"
                          alt="PicoCTF logo"
                        />
                        <div className="ml-4">
                          <p>PicoCTF 2023</p>
                          52 challenges available
                        </div>
                      </div>

                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4 rounded-full"
                          src="https://imaginaryctf.org/img/logo.png"
                          alt="imaginaryCTF logo"
                        />
                        <div className="ml-4">
                          <p>imaginaryCTF</p>
                          <p>153 challenges available</p>
                        </div>
                      </div>

                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4"
                          src="https://avatars.githubusercontent.com/u/5315773?s=280&v=4"
                          alt="PicoCTF logo"
                        />
                        <div className="ml-4">
                          <p>PicoCTF 2024</p>
                          40 challenges available
                        </div>
                      </div>
                    </div>

                    <h2 className="text-lg uppercase mb-1 text-neutral-400 mt-4">Category Sets</h2>

                    <div className="grid grid-cols-4 gap-x-4">
                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4"
                          src="https://avatars.githubusercontent.com/u/5315773?s=280&v=4"
                          alt="PicoCTF logo"
                        />
                        <div className="ml-4">
                          <p>PicoCTF 2023</p>
                          52 challenges available
                        </div>
                      </div>

                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4 rounded-full"
                          src="https://imaginaryctf.org/img/logo.png"
                          alt="imaginaryCTF logo"
                        />
                        <div className="ml-4">
                          <p>imaginaryCTF</p>
                          <p>153 challenges available</p>
                        </div>
                      </div>

                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4"
                          src="https://avatars.githubusercontent.com/u/5315773?s=280&v=4"
                          alt="PicoCTF logo"
                        />
                        <div className="ml-4">
                          <p>PicoCTF 2024</p>
                          40 challenges available
                        </div>
                      </div>

                      <div className="bg-neutral-800 px-2 py-3 w-full text-white flex mx-auto border border-neutral-600">
                        <img
                          width="50"
                          className="ml-4"
                          src="https://avatars.githubusercontent.com/u/5315773?s=280&v=4"
                          alt="PicoCTF logo"
                        />
                        <div className="ml-4">
                          <p>PicoCTF 2024</p>
                          40 challenges available
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <Community challenges={challenges} />
              </div>
            </div>
          </div>
        </main>
        <div className="flex h-full w-full grow basis-0" />
        <Footer />
      </div>
    </>
  );
}
