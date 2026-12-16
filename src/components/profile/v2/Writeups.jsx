import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import request from '@/utils/request';
import { Dialog } from '@headlessui/react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { extractSafeYoutubeId } from '@/utils/formatters';

const Writeups = ({ user }) => {
  const [writeups, setWriteups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedWriteup, setSelectedWriteup] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!user?.username) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const fetchWriteups = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${user.username}/writeups`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled) return;
        setWriteups(Array.isArray(response) ? response : []);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        if (err?.name !== 'AbortError') {
          setError(err.message);
        }
        setLoading(false);
      }
    };

    fetchWriteups();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [user?.username]);

  const openModal = (writeup) => {
    if (
      window.confirm(
        'Are you sure you want to view this writeup? You will not earn points for this challenge.'
      )
    ) {
      setSelectedWriteup(writeup);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedWriteup(null);
  };

  if (loading) return <div className="text-neutral-400">Loading...</div>;
  if (error) return <div className="text-red-400">API Error: {error}</div>;

  const safeVideoId = selectedWriteup?.hasVideo
    ? extractSafeYoutubeId(selectedWriteup.videoUrl)
    : '';

  return (
    <div className="mt-4 rounded-sm">
      {writeups.length > 0 ? (
        <div className="overflow-auto">
          {writeups.map((writeup) => (
            <div
              key={writeup.id || `${writeup.challengeId}-${writeup.title}`}
              className="relative mb-2 bg-neutral-700/50 hover:bg-neutral-700/90 transition-colors duration-100 px-5 py-2 w-full text-white flex mx-auto"
            >
              <div className="w-full flex">
                <div>
                  <h3 className="text-xl">
                    <button
                      type="button"
                      onClick={() => openModal(writeup)}
                      className="text-left hover:underline cursor-pointer"
                    >
                      <span className="absolute inset-0" aria-hidden="true" />
                      {writeup.title}
                    </button>
                  </h3>
                  <p className="text-sm font-semibold">
                    <Link
                      href={`/users/${user.username}`}
                      className="relative z-10 text-blue-500 hover:underline"
                    >
                      @{user.username}
                    </Link>
                  </p>
                </div>
                <div className="ml-auto mt-2">
                  <p className="text-sm text-right hidden">{writeup.views} views</p>
                  <div className="space-x-2 text-right text-lg">
                    <i className="fas fa-arrow-up text-green-500" aria-hidden="true" />{' '}
                    {writeup.upvotes}
                    <i className="fas fa-arrow-down text-red-500" aria-hidden="true" />{' '}
                    {writeup.downvotes}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="align-center duration-4000 col-span-5 mx-auto min-h-[190px] w-full min-w-[200px] rounded-sm border border-2 border-neutral-700 bg-neutral-800 px-4 py-4 text-center transition-colors ease-in-out hover:bg-neutral-700/40">
          <img
            src="/CuteKana.png"
            alt="Cute Kana mascot"
            width="100"
            className="mx-auto mt-2 px-1"
          />
          <h1 className="mx-auto mt-2 text-center text-xl text-white">
            No Writeups Created Yet...
          </h1>
        </div>
      )}

      {selectedWriteup && (
        <Dialog
          open={isModalOpen}
          onClose={closeModal}
          className="fixed inset-0 z-10 overflow-y-auto"
        >
          <div className="flex items-center justify-center min-h-screen px-4">
            <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />
            <div className="relative bg-neutral-800 text-white w-full rounded max-w-3xl mx-auto p-6">
              <h1 className="text-2xl">{selectedWriteup.title}</h1>
              <p>
                Authored by{' '}
                <Link
                  href={`/users/${user.username}`}
                  className="text-blue-500 hover:underline"
                >
                  {user.username}
                </Link>{' '}
                for challenge{' '}
                <Link
                  href={`/challenges/${selectedWriteup.challengeId}`}
                  className="text-yellow-500 hover:underline"
                >
                  {selectedWriteup.challenge?.title}
                </Link>
                .
              </p>
              <div className="mt-2">
                {selectedWriteup.hasVideo && safeVideoId && (
                  <div className="text-white rounded-lg mb-4">
                    <iframe
                      width="100%"
                      height="415"
                      title={
                        selectedWriteup.title
                          ? `${selectedWriteup.title} video`
                          : 'Writeup video'
                      }
                      src={`https://www.youtube.com/embed/${safeVideoId}`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                <MarkdownViewer content={selectedWriteup.content} />
              </div>

              <button
                type="button"
                className="mt-6 bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-sm"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};

export default Writeups;