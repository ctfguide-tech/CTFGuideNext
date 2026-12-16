import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SideNavContent } from '@/components/dashboard/SideNavContents';
import request from '@/utils/request';

export default function Dashboard() {
  const [bio, setBio] = useState(null);
  const [bioInput, setBioInput] = useState('');
  const [openBio, setOpenBio] = useState(false);
  const [banner, bannerState] = useState(false);
  const [authError, setAuthError] = useState(false);

  // Get and store user data
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadAccount() {
      const data = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (cancelled) return;
      if (!data || data.error) {
        setAuthError(true);
        return;
      }
      const nextBio = data.bio === null || data.bio === '' ? 'No bio set.' : data.bio;
      setBio(nextBio);
      setBioInput(data.bio || '');
    }

    loadAccount();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  function openTheBio() {
    setBioInput(bio && bio !== 'No bio set.' ? bio : '');
    setOpenBio(true);
  }

  function closeBannerAndBio() {
    bannerState(false);
    setOpenBio(false);
  }

  function handleBioChange(event) {
    setBioInput(event.target.value);
    bannerState(true);
  }

  async function saveBio() {
    const nextBio = bioInput;
    setBio(nextBio || 'No bio set.');
    closeBannerAndBio();

    const data = await request(
      `${process.env.NEXT_PUBLIC_API_URL}/account`,
      'PUT',
      { bio: nextBio }
    );
    if (data && typeof data.bio === 'string') {
      setBio(data.bio || 'No bio set.');
      setBioInput(data.bio);
    }
  }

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
          <SideNavContent />

          {/* Main content area */}
          <div className="flex-1 mt-5 justify-center items-center w-full">
            {authError ? (
              <div className="mt-6 rounded-lg bg-neutral-800/50 p-6 text-white">
                <p className="text-lg">Please sign in to view and edit your profile.</p>
                <Link
                  href="/login"
                  className="mt-3 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Go to Login
                </Link>
              </div>
            ) : (
              <>
                {/* Add profile content here */}
                <div>
                  <div className="flex items-center">
                    <h1 className="mt-5 text-xl text-gray-300">Your Bio</h1>
                    <div className="ml-auto">
                      {!openBio ? (
                        <button
                          type="button"
                          className="px-2 text-lg mt-5 font-medium text-white bg-neutral-800 hover:bg-neutral-700"
                          onClick={openTheBio}
                        >
                          Edit
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="px-2 text-lg mt-5 font-medium text-white bg-red-700 hover:bg-red-600"
                          onClick={closeBannerAndBio}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    {openBio ? (
                      <div>
                        <label htmlFor="bio" className="sr-only">
                          Your Bio
                        </label>
                        <textarea
                          id="bio"
                          style={{ backgroundColor: '#212121', resize: 'none' }}
                          readOnly={false}
                          value={bioInput}
                          onChange={handleBioChange}
                          placeholder="Tell us about yourself!"
                          className="mt-3 w-full rounded-lg border-none bg-neutral-800/50 px-6 py-3 text-lg text-white"
                        />
                      </div>
                    ) : (
                      <h1 className="mt-3 rounded-lg border-none bg-neutral-800/50 px-6 py-3 text-lg text-white">
                        {bio === null || bio === '' ? 'No bio set.' : bio}
                      </h1>
                    )}
                  </div>
                </div>
                <div>
                  {/* Badge Content */}
                  <h1 className="mt-5 text-xl text-gray-300">Badges</h1>
                  <h1 className="mt-3 rounded-lg border-none bg-neutral-800/50 px-6 py-3 text-lg text-white">
                    Hmm, looks like you have no badges yet.
                  </h1>
                </div>
                <div className="hidden">
                  {/* Pinned Challenges Content */}
                  <h1 className="mt-5 text-xl text-gray-300">Pinned Challenges</h1>
                  <h1 className="mt-3 rounded-lg border-none bg-neutral-800/50 px-6 py-3 text-lg text-white">
                    Challenge content here.
                  </h1>
                </div>
                <div className="hidden">
                  {/* Pinned Challenges Content */}
                  <h1 className="mt-5 text-xl text-gray-300">Statistics</h1>
                  <h1 className="mt-3 rounded-lg border-none bg-neutral-800/50 px-6 py-3 text-lg text-white">
                    This feature is temporarily disabled.
                  </h1>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
      {banner && openBio && (
        <div
          style={{ backgroundColor: '#212121' }}
          id="savebanner"
          className="fixed inset-x-0 bottom-0 flex flex-col justify-between gap-y-4 gap-x-8 p-6 ring-1 ring-gray-900/10 md:flex-row md:items-center lg:px-8"
        >
          <p className="max-w-4xl text-2xl leading-6 text-white">
            You have unsaved changes.
          </p>
          <div className="flex flex-none items-center gap-x-5">
            <button
              onClick={saveBio}
              type="button"
              className="rounded-md bg-green-700 px-3 py-2 text-xl font-semibold text-white shadow-sm hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            >
              Save Changes
            </button>
            <button
              onClick={closeBannerAndBio}
              type="button"
              className="text-xl font-semibold leading-6 text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
