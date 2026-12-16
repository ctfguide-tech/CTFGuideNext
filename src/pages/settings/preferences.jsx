import request, { fetchJson } from '@/utils/request';
import Head from 'next/head';
import { Footer } from '@/components/Footer';
import { StandardNav } from '@/components/StandardNav';
import Sidebar from '@/components/settingComponents/sidebar';
import { useState, useEffect, useRef } from 'react';
import Dropdown from '@/components/settingComponents/dropdown';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Preferences() {
  const [friendAccept, setFriendAccept] = useState(false);
  const [challengeVerify, setChallengeVerify] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadPreferences() {
      const data = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account/preferences`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (!cancelled && Array.isArray(data)) {
        setFriendAccept(Boolean(data[0]?.value));
        setChallengeVerify(Boolean(data[1]?.value));
      }
    }

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    loadPreferences();
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      controller.abort();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  async function savePreferences() {
    if (savingRef.current || isSaving) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      const response = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_URL}/account/preferences`,
        {
          method: 'PUT',
          includeAuth: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            FRIEND_ACCEPT: friendAccept,
            CHALLENGE_VERIFY: challengeVerify,
          }),
        }
      );

      if (response.ok) {
        toast.success('Preferences saved');
      } else {
        toast.error('Failed to save preferences');
      }
    } catch {
      toast.error('Failed to save preferences');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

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
        {isMobile ? <Dropdown tab="../settings/preferences" /> : <Sidebar />}
        <div className="flex-1 px-4 max-w-3xl xl:overflow-y-auto">
          <div className="mx-auto mr-auto px-4 py-10 sm:px-6 lg:px-5 lg:py-12">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Email Preferences
            </h1>

            <div className="mt-6 space-y-8">
              <fieldset>
                <legend className="sr-only">Notifications</legend>
                <div className="space-y-5">
                  <div className="relative flex items-start">
                    <div className="flex h-6 items-center">
                      <input
                        id="friend-notif"
                        aria-describedby="comments-description"
                        name="comments"
                        type="checkbox"
                        checked={friendAccept}
                        onChange={(e) => setFriendAccept(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                      />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                      <label
                        htmlFor="friend-notif"
                        className="font-medium text-white"
                      >
                        Friend Requests
                      </label>
                      <p
                        id="comments-description"
                        className="text-neutral-400"
                      >
                        Get notified when someones accepts or sends you a
                        friend request.
                      </p>
                    </div>
                  </div>
                  <div className="relative flex items-start">
                    <div className="flex h-6 items-center">
                      <input
                        id="challenge-notif"
                        aria-describedby="candidates-description"
                        name="candidates"
                        type="checkbox"
                        checked={challengeVerify}
                        onChange={(e) => setChallengeVerify(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                      />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                      <label
                        htmlFor="challenge-notif"
                        className="font-medium text-white"
                      >
                        Creator Notifications
                      </label>
                      <p
                        id="candidates-description"
                        className="text-neutral-400"
                      >
                        Get notified when your challenges get verified.
                      </p>
                    </div>
                  </div>
                </div>
              </fieldset>

              <div className="flex justify-end gap-x-3 pt-8">
                <button
                  id="savePreferences"
                  type="button"
                  disabled={isSaving}
                  onClick={savePreferences}
                  className="rounded-md bg-blue-500 px-4 py-2 text-white disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="dark"
              />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}