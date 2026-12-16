import { useEffect, useRef, useState } from 'react';
import { Dialog } from '@headlessui/react';
import Link from 'next/link';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import Menu from '@/components/editor/Menu';
import { extractSafeYoutubeId } from '@/utils/formatters';
import request from '@/utils/request';

function WriteupDetailModal({
  isOpen,
  onClose,
  selectedWriteup,
  upvotes,
  downvotes,
  hasVideo,
  videoLink,
  onUpvote,
  onDownvote,
}) {
  const safeYoutubeId = hasVideo ? extractSafeYoutubeId(videoLink) : '';

  return (
    <Dialog open={isOpen} onClose={onClose} className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />
        <div className="relative bg-neutral-800 text-white w-full rounded max-w-3xl mx-auto p-6">
          <div className="flex">
            <div>
              <h1 className="text-2xl">{selectedWriteup.title}</h1>
              <p>
                Authored by{' '}
                <Link
                  href={`/users/${selectedWriteup.user.username}`}
                  className="text-blue-500 hover:underline"
                >
                  {selectedWriteup.user.username}
                </Link>{' '}
                for challenge{' '}
                <Link
                  href={`/challenges/${selectedWriteup.challengeId}`}
                  className="text-yellow-500 hover:underline"
                >
                  {selectedWriteup.title}
                </Link>
                .
              </p>
            </div>
            <div className="ml-auto">
              <button
                type="button"
                aria-label={`Upvote writeup (${upvotes})`}
                className="px-2 rounded-full bg-green-700 hover:bg-green-600"
                onClick={() => onUpvote(selectedWriteup.id)}
              >
                <i className="fas fa-arrow-up" aria-hidden="true" /> {upvotes}
              </button>
              <button
                type="button"
                aria-label={`Downvote writeup (${downvotes})`}
                className="px-2 rounded-full bg-red-700 hover:bg-red-600 ml-2"
                onClick={() => onDownvote(selectedWriteup.id)}
              >
                <i className="fas fa-arrow-down" aria-hidden="true" /> {downvotes}
              </button>
            </div>
          </div>

          <div className="mt-2 text-white overflow-auto">
            {safeYoutubeId && (
              <div className="text-white rounded-lg mb-4">
                <iframe
                  title={
                    selectedWriteup.title
                      ? `${selectedWriteup.title} video walkthrough`
                      : 'Writeup video walkthrough'
                  }
                  sandbox="allow-scripts allow-forms allow-popups allow-presentation"
                  width="100%"
                  height="415"
                  src={`https://www.youtube.com/embed/${safeYoutubeId}`}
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
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function ConfirmWriteupDialog({ isOpen, onClose, onConfirm }) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />
        <div className="relative bg-neutral-800 text-white w-full max-w-xl mx-auto p-6 rounded">
          <Dialog.Title className="text-xl font-semibold">
            <i className="fas fa-exclamation-triangle text-yellow-500 mr-2" aria-hidden="true" />
            Are you sure you want to view this writeup?
          </Dialog.Title>
          <p className="mt-2 mb-4">
            You will not be able to get points for this challenge if you view this writeup. Do you
            want to continue?
          </p>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-2 rounded border-none"
          >
            Continue
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-2 border-none bg-neutral-700 hover:bg-neutral-600 text-white px-4 py-2 rounded"
          >
            Nevermind
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function EmptyWriteupsNotice() {
  return (
    <div className="px-3">
      <section className="w-full mx-auto mt-2 rounded-sm bg-neutral-900 py-6 text-center text-white">
        <i
          className="text-4xl fas fa-exclamation-circle text-neutral-700/80 mb-2 block"
          aria-hidden="true"
        />
        <p className="text-xl">Looks like no writeups have been made for this challenge yet.</p>
        <p className="text-sm text-neutral-300 mt-1">Maybe you could create one?</p>
      </section>
    </div>
  );
}

export function WriteUpPage({ cache }) {
  const { challenge } = cache;
  const challengeId = challenge?.id;
  const [writeups, setWriteups] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [solvedChallenges, setSolvedChallenges] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWriteup, setSelectedWriteup] = useState(null);
  const [upvotes, setUpvotes] = useState(0);
  const [downvotes, setDownvotes] = useState(0);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const pendingWriteupRef = useRef(null);
  const [hasVideo, setHasVideo] = useState(false);
  const [videoLink, setVideoLink] = useState('');

  useEffect(() => {
    if (!challengeId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    const fetchWriteups = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challengeId}/writeups`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled && Array.isArray(response) && response.length > 0) {
          setWriteups(response);
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error('Error fetching writeups:', error);
        }
      }
    };

    fetchWriteups();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [challengeId]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchSolvedChallenges = async () => {
      try {
        const accountResponse = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled || !accountResponse?.username) return;

        const solvedResponse = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${accountResponse.username}/solvedChallenges`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled && Array.isArray(solvedResponse)) {
          setSolvedChallenges(solvedResponse);
        }
      } catch (error) {
        if (!cancelled && error?.name !== 'AbortError') {
          console.error('Error fetching solved challenges:', error);
        }
      }
    };

    fetchSolvedChallenges();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const submitWriteupVote = async (writeupId, direction) => {
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/writeups/${writeupId}/${direction}`,
        'POST',
        { message: `${direction} writeup` }
      );
      if (response?.success) {
        setUpvotes(response.upvotes);
        setDownvotes(response.downvotes);
      } else {
        console.error(`Failed to ${direction}:`, response?.message);
      }
    } catch (error) {
      console.error(`Error ${direction} writeup:`, error);
    }
  };

  const openModal = async () => {
    const target = pendingWriteupRef.current;
    if (!target) return;
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/writeups/fetch/${target.id}`;
      const response = await request(url, 'GET', null);
      if (response) {
        setUpvotes(response.upvotes);
        setHasVideo(Boolean(response.hasVideo));
        setVideoLink(response.videoUrl || '');
        setDownvotes(response.downvotes);
        setSelectedWriteup({ ...target, content: response.content });
      }
    } catch (err) {
      console.log(err);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedWriteup(null);
  };

  return (
    <>
      <div className="flex">
        <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
          <h2 className="text-2xl font-semibold pt-2 flex items-center">
            Writeups
            <span className="bg-neutral-600 px-1 text-sm ml-2">
              <i className="fas fa-flask" aria-hidden="true" /> Experimental Feature
            </span>
          </h2>
        </div>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-2 py-1 mt-5 text-sm mr-4"
          >
            New Draft
          </button>
        </div>
      </div>
      <div className="px-4 overflow-auto">
        {writeups.map((writeup) => (
          <button
            type="button"
            key={writeup.id}
            onClick={() => {
              pendingWriteupRef.current = writeup;
              setIsConfirmModalOpen(true);
            }}
            className="mb-2 bg-neutral-700/50 hover:bg-neutral-700/90 transition-colors duration-100 hover:cursor-pointer px-5 py-2 w-full text-white flex mx-auto text-left"
          >
            <div className="w-full flex">
              <div>
                <div className="text-xl flex items-center font-medium">
                  <i
                    className={`${
                      writeup.hasVideo
                        ? 'fab fa-youtube text-red-500'
                        : 'fas fa-book text-indigo-500'
                    } mr-2 text-md`}
                    aria-hidden="true"
                  />
                  {writeup.title}
                </div>
                <p className="text-sm text-blue-500 font-semibold">@{writeup.user.username}</p>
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
          </button>
        ))}
      </div>
      {!writeups.length && <EmptyWriteupsNotice />}
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />

      {selectedWriteup && (
        <WriteupDetailModal
          isOpen={isModalOpen}
          onClose={closeModal}
          selectedWriteup={selectedWriteup}
          upvotes={upvotes}
          downvotes={downvotes}
          hasVideo={hasVideo}
          videoLink={videoLink}
          onUpvote={(id) => submitWriteupVote(id, 'upvote')}
          onDownvote={(id) => submitWriteupVote(id, 'downvote')}
        />
      )}

      {isConfirmModalOpen && (
        <ConfirmWriteupDialog
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={() => {
            setIsConfirmModalOpen(false);
            openModal();
          }}
        />
      )}

      <Menu open={isCreating} setOpen={setIsCreating} solvedChallenges={solvedChallenges} />
    </>
  );
}
