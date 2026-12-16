import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Menu from '@/components/editor/Menu';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import request from '@/utils/request';

function WriteupView({ writeup, onBack }) {
  const [upvotes, setUpvotes] = useState(writeup.upvotes);
  const [downvotes, setDownvotes] = useState(writeup.downvotes);

  async function voteWriteup(writeupId, action) {
    try {
      const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/writeups/${writeupId}/${action}`;
      const message = action === 'upvote' ? 'Upvoted writeup' : 'Downvoted writeup';
      const response = await request(endpoint, 'POST', { message });
      if (response?.success) {
        setUpvotes(response.upvotes);
        setDownvotes(response.downvotes);
      } else {
        console.error(`Failed to ${action}:`, response?.message);
      }
    } catch (error) {
      console.error(`Error during ${action}:`, error);
    }
  }

  return (
    <div className="px-4 mt-4">
      <div className="flex">
        <div>
          <h1 className="text-3xl">{writeup.title}</h1>
          <p>Authored by {writeup.user?.username}</p>
        </div>
        <div className="ml-auto mt-3 text-right">
          <button
            type="button"
            className="hover:text-neutral-200 mb-2"
            onClick={onBack}
          >
            <i className="fas fa-long-arrow-alt-left" aria-hidden="true" /> View
            all writeups
          </button>
          <br />
          <button
            type="button"
            aria-label="Upvote writeup"
            className="px-2 rounded-full bg-green-700 hover:bg-green-600"
            onClick={() => voteWriteup(writeup.id, 'upvote')}
          >
            <i className="fas fa-arrow-up" aria-hidden="true" /> {upvotes || 0}
          </button>
          <button
            type="button"
            aria-label="Downvote writeup"
            className="px-2 rounded-full bg-red-700 hover:bg-red-600 ml-2"
            onClick={() => voteWriteup(writeup.id, 'downvote')}
          >
            <i className="fas fa-arrow-down" aria-hidden="true" />{' '}
            {downvotes || 0}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <MarkdownViewer content={writeup.content} />
      </div>
    </div>
  );
}

function EmptyWriteupsNotice() {
  return (
    <section className="mx-3 mt-2 rounded-sm bg-neutral-900 py-6 text-center text-white">
      <i
        className="text-4xl fas fa-exclamation-circle text-neutral-700/80"
        aria-hidden="true"
      />
      <h3 className="mt-2 text-xl font-medium">
        Looks like no writeups have been made for this challenge yet.
      </h3>
      <p className="text-sm text-neutral-300">Maybe you could create one?</p>
    </section>
  );
}

export function WriteUpPage() {
  const router = useRouter();
  const [selectedWriteup, setSelectedWriteup] = useState(null);
  const [urlChallengeId] = router?.query?.id ?? [undefined];
  const [isCreating, setIsCreating] = useState(false);
  const [solvedChallenges, setSolvedChallenges] = useState([]);
  const [writeUp, setWriteUp] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchSolved() {
      try {
        const account = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account`,
          'GET',
          null
        );
        if (cancelled || !account?.username) return;
        const challenges = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${account.username}/solvedChallenges`,
          'GET',
          null
        );
        if (!cancelled && Array.isArray(challenges)) {
          setSolvedChallenges(challenges);
        }
      } catch (err) {
        console.log(err);
      }
    }

    fetchSolved();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!urlChallengeId) return undefined;
    let cancelled = false;

    async function fetchWriteups() {
      try {
        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}/writeups`,
          'GET',
          null
        );
        if (cancelled) return;
        if (Array.isArray(data)) {
          setWriteUp(data);
        }
      } catch (err) {
        console.log(err);
      }
    }

    fetchWriteups();
    return () => {
      cancelled = true;
    };
  }, [urlChallengeId]);

  return (
    <>
      <div className="flex">
        {!selectedWriteup && (
          <>
            <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
              <h2 className="text-2xl font-semibold pt-2">Write Ups</h2>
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
          </>
        )}
      </div>

      {selectedWriteup ? (
        <WriteupView
          writeup={selectedWriteup}
          onBack={() => setSelectedWriteup(null)}
        />
      ) : (
        <div className="px-4 overflow-auto">
          {writeUp.map((writeup) => (
            <button
              type="button"
              key={writeup.id ?? `${writeup.title}-${writeup.user?.username}`}
              onClick={() => setSelectedWriteup(writeup)}
              className="text-left mb-1 bg-neutral-700 hover:bg-neutral-600 hover:cursor-pointer px-5 py-3 w-full text-white flex mx-auto border border-neutral-600"
            >
              <div className="w-full flex">
                <div>
                  <h3 className="text-2xl">{writeup.title}</h3>
                  <p className="text-sm">Authored by {writeup.user?.username}</p>
                </div>
                <div className="ml-auto mt-2">
                  <p className="text-sm text-right">452 views</p>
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
      )}

      {!writeUp.length && <EmptyWriteupsNotice />}

      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
      <Menu
        open={isCreating}
        setOpen={setIsCreating}
        solvedChallenges={solvedChallenges}
      />
    </>
  );
}
