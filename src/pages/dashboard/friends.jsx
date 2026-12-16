import Head from 'next/head';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Transition, Dialog } from '@headlessui/react';
import { StandardNav } from '@/components/StandardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SideNavContent } from '@/components/dashboard/SideNavContents';
import { FriendCard } from '@/components/dashboard/FriendCard';
import { FriendRequestCard } from '@/components/dashboard/FriendRequestCard';
import { fetchJson } from '@/utils/request';

export default function Dashboard() {
  const [username, setUsername] = useState(null);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const pendingActionRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadFriends() {
      try {
        const storedUsername = localStorage.getItem('username');
        if (!cancelled) {
          setUsername(storedUsername);
        }
        if (!storedUsername) return;

        const listUrl = `${process.env.NEXT_PUBLIC_API_URL}/friends/${storedUsername}/friendList`;
        const listRes = await fetchJson(listUrl, {
          method: 'GET',
          includeAuth: true,
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
        });

        if (cancelled || !listRes.ok || !Array.isArray(listRes.data?.friends)) {
          return;
        }

        const friendResponses = await Promise.all(
          listRes.data.friends.map((friend) =>
            fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/users/${friend}`, {
              method: 'GET',
              includeAuth: true,
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
            })
          )
        );

        if (!cancelled) {
          const validFriends = friendResponses
            .filter((res) => res.ok && res.data)
            .map((res) => res.data);
          setFriends(validFriends);
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.error('Error loading friends:', err);
        }
      }
    }

    async function loadPendingRequests() {
      try {
        const pendingRes = await fetchJson(
          `${process.env.NEXT_PUBLIC_API_URL}/friends/pendingRequests`,
          {
            method: 'GET',
            includeAuth: true,
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
          }
        );

        if (!cancelled && pendingRes.ok && Array.isArray(pendingRes.data)) {
          setRequests(pendingRes.data);
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.error('Error loading pending requests:', err);
        }
      }
    }

    loadFriends();
    loadPendingRequests();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const handleAccept = async (id) => {
    if (pendingActionRef.current) return;
    pendingActionRef.current = true;
    try {
      const response = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_URL}/friends/accept/${id}`,
        {
          method: 'PUT',
          includeAuth: true,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) return;

      const acceptedRequest = requests.find((request) => request.id === id);
      setRequests((prevRequests) =>
        prevRequests.filter((request) => request.id !== id)
      );

      if (acceptedRequest?.requester?.username) {
        const newFriend = {
          username: acceptedRequest.requester.username,
          followersNum: 2,
          followingNum: 2,
        };
        setFriends((prevFriends) => [...prevFriends, newFriend]);
      }
    } catch (err) {
      console.error('Error accepting friend request:', err);
    } finally {
      pendingActionRef.current = false;
    }
  };

  const handleDecline = async (id) => {
    if (pendingActionRef.current) return;
    pendingActionRef.current = true;
    try {
      const response = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_URL}/friends/reject/${id}`,
        {
          method: 'DELETE',
          includeAuth: true,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) return;

      setRequests((prevRequests) =>
        prevRequests.filter((request) => request.id !== id)
      );
    } catch (err) {
      console.error('Error declining friend request:', err);
    } finally {
      pendingActionRef.current = false;
    }
  };

  const handlePopupOpen = () => {
    setIsPopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    localStorage.setItem('22-18-update', 'false');
  };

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
          {/* Sidebar */}
          <SideNavContent username={username} />

          {/* Main content area */}
          <div className="flex-1 mt-5 justify-center items-center">
            <div className="flex items-center">
              <h1 className="mt-5 text-3xl text-white">Friends</h1>
              <button
                type="button"
                className="ml-auto popup-button text-white mt-5 rounded-md px-3 py-2 bg-neutral-800 hover:bg-neutral-700 transition ease-in-out"
                onClick={handlePopupOpen}
              >
                View Friend Requests
              </button>

              <Transition.Root show={isPopupOpen} as={Fragment}>
                <Dialog
                  as="div"
                  className="fixed z-10 inset-0 overflow-y-auto"
                  onClose={handlePopupClose}
                >
                  <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                  >
                    <div
                      aria-hidden="true"
                      className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity"
                    />
                  </Transition.Child>
                  <div className="flex items-end justify-center min-h-screen pt-4 px-4 text-center sm:block sm:p-0">
                    <Transition.Child
                      as={Fragment}
                      enter="ease-out duration-300"
                      enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                      enterTo="opacity-100 translate-y-0 sm:scale-100"
                      leave="ease-in duration-200"
                      leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                      leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                    >
                      <Dialog.Panel
                        style={{
                          fontFamily: 'Poppins, sans-serif',
                          backgroundColor: '#161716',
                        }}
                        className="max-w-6xl relative inline-block align-bottom w-5/6 pb-4 pt-5 bg-gray-900 border border-gray-700 rounded-lg px-20 text-left overflow-hidden shadow-xl transform transition-[opacity,transform] sm:my-8 sm:align-middle"
                      >
                        <div>
                          <div className="mt-3 sm:mt-5">
                            <Dialog.Title as="h1" className="text-white text-4xl text-center">
                              Friend Requests
                            </Dialog.Title>
                            <div className="flex items-center flex-col h-full">
                              <div className="grid grid-cols-1 w-full">
                                {requests != null &&
                                  requests.map((request) => (
                                    <FriendRequestCard
                                      key={request.id || request.requester?.username}
                                      username={request.requester.username}
                                      followers="2"
                                      following="2"
                                      onAccept={() => handleAccept(request.id)}
                                      onDecline={() => handleDecline(request.id)}
                                    />
                                  ))}
                              </div>
                              <button
                                type="button"
                                className="text-white mt-5 mx-4 px-2 py-2 bg-neutral-800 hover:text-neutral-500 hover:bg-neutral-700"
                                onClick={handlePopupClose}
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        </div>
                      </Dialog.Panel>
                    </Transition.Child>
                  </div>
                </Dialog>
              </Transition.Root>
            </div>
            <div className="mb-12 mx-auto grid max-w-7xl grid-cols-1 gap-4 text-center md:grid-cols-3 lg:grid-cols-3">
              {friends != null &&
                friends.map(
                  (friend) =>
                    friend != null && (
                      <FriendCard
                        key={friend.id || friend.username}
                        username={friend.username}
                        followers={friend.followersNum}
                        following={friend.followingNum}
                      />
                    )
                )}
            </div>
            {!friends && (
              <h1 className="mt-5 text-3xl text-white">No Friends Added... 😕</h1>
            )}
            <div className="border border-yellow-600 bg-yellow-900 px-2 py-1 rounded-lg">
              <h1 className="text-white">
                This feature is currently disabled. Starting Sept 17, you&apos;ll start seeing UI related to social features. But, they are not ready to use. Only CTFGuide developers will have access.
              </h1>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}