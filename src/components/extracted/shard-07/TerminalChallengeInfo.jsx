import Link from 'next/link';
import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import { DocumentTextIcon } from '@heroicons/react/20/solid';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const DIFFICULTY_COLORS = {
  BEGINNER: 'bg-blue-500 text-blue-50',
  EASY: 'bg-green-500 text-green-50',
  MEDIUM: 'bg-orange-500 text-orange-50',
  HARD: 'bg-red-500 text-red-50',
  INSANE: 'bg-purple-500 text-purple-50',
};

export function TabLink({ tabName, selected, url }) {
  const selectedStyle = selected
    ? 'text-white bg-neutral-600'
    : 'text-neutral-400';
  return (
    <Link
      href={url}
      className={`flex justify-center items-center ${selectedStyle} hover:text-white px-2 hover:bg-neutral-600 rounded-sm h-full`}
    >
      <DocumentTextIcon className="text-blue-500 w-6 mr-1 inline-flex" aria-hidden="true" />
      {tabName ?? 'Tab'}
    </Link>
  );
}

function Tag({
  bgColor = 'bg-neutral-700',
  textColor = 'text-neutral-50',
  children,
}) {
  return (
    <span className={`${bgColor} ${textColor} capitalize rounded-sm px-2`}>
      {children}
    </span>
  );
}

export function HintsPage({ cache }) {
  const { challenge } = cache;
  const [hints, setHints] = useState([]);
  const challengeId = challenge?.id;

  useEffect(() => {
    if (!challengeId) return undefined;
    let cancelled = false;

    async function fetchHints() {
      const url = `${baseUrl}/challenges/${challengeId}/getHints`;
      const data = await request(url, 'GET', null);
      if (cancelled) return;
      if (data && data.success) {
        setHints(Array.isArray(data.hintArray) ? data.hintArray : []);
      }
    }

    fetchHints();
    return () => {
      cancelled = true;
    };
  }, [challengeId]);

  const showHint = async (i) => {
    if (!challengeId) return;
    const url = `${baseUrl}/challenges/hints-update`;
    const body = {
      hintsUsed: i,
      challengeId,
    };

    const data = await request(url, 'POST', body);
    if (data && data.success) {
      setHints((prev) =>
        prev.map((hint, idx) =>
          idx === i ? { ...hint, message: data.hintMessage } : hint
        )
      );
    } else {
      console.log('problem when fetching hints');
    }
  };

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <h1 className="text-2xl font-semibold py-2 line-clamp-1">Hints</h1>
        <div style={{ padding: '5px', margin: '5px' }}>
          {hints.map((hint, idx) => {
            const hintKey = hint.id ?? `${hint.penalty}-${hint.message}`;
            return (
              <button
                type="button"
                key={hintKey}
                className="text-left mb-2 mt-3 w-full border-l-2 border-yellow-600 hover:cursor-pointer bg-[#212121] px-4 py-2 text-md opacity-75 transition-opacity duration-150 hover:opacity-100"
                onClick={() => showHint(idx)}
              >
                <div style={{ maxWidth: '90%' }}>
                  <p className="text-white">
                    <span>{hint.message}</span>
                  </p>
                </div>
                <span className="mt-1 text-sm text-white">
                  {Math.abs(hint.penalty)} point penalty
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}

export function DescriptionPage({ cache }) {
  const { challenge } = cache;
  const [votes, setVotes] = useState(null);
  const [authorPfp, setAuthorPfp] = useState('');
  const creator = challenge?.creator || '';

  useEffect(() => {
    if (!creator) return undefined;
    let cancelled = false;

    async function fetchAuthorPfp() {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${creator}/pfp`;
        const result = await request(endPoint, 'GET', null);
        if (!cancelled) {
          setAuthorPfp(
            result ||
              `https://robohash.org/${creator}.png?set=set1&size=150x150`
          );
        }
      } catch {
        // ignore pfp fetch failure
      }
    }

    fetchAuthorPfp();
    return () => {
      cancelled = true;
    };
  }, [creator]);

  async function vote(direction) {
    if (!challenge?.id) return;
    const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/${challenge.id}/${direction}`;
    const response = await request(url, 'POST', {});
    if (!response || !response.success) {
      console.log(`unable to ${direction}`);
      return;
    }
    setVotes({ upvotes: response.upvotes, downvotes: response.downvotes });
  }

  const upvotes = votes?.upvotes ?? challenge?.upvotes;
  const downvotes = votes?.downvotes ?? challenge?.downvotes;
  const avatarSrc =
    authorPfp ||
    (creator ? `https://robohash.org/${creator}.png?set=set1&size=150x150` : '');

  return (
    <>
      <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
        <div className="flex items-center py-2">
          <h1 className="text-4xl font-semibold line-clamp-1">
            {challenge ? (
              challenge.title
            ) : (
              <Skeleton baseColor="#333" highlightColor="#666" />
            )}
          </h1>
          <div className="ml-auto rounded-sm text-right text-2xl flex items-center">
            <button
              type="button"
              onClick={() => vote('upvote')}
              aria-label="Upvote challenge"
              className="cursor-pointer px-2 hover:bg-neutral-700 rounded-sm"
            >
              <i className="mr-2 fas fa-arrow-up text-green-500" aria-hidden="true" />
              {upvotes}
            </button>
            <button
              type="button"
              onClick={() => vote('downvote')}
              aria-label="Downvote challenge"
              className="cursor-pointer px-2 hover:bg-neutral-700 rounded-sm"
            >
              <i className="mr-2 fas fa-arrow-down text-red-500" aria-hidden="true" />
              {downvotes}
            </button>
          </div>
        </div>

        <h2 className="flex flex-wrap gap-2 pb-2">
          {challenge ? (
            <>
              <Tag
                bgColor={DIFFICULTY_COLORS[challenge.difficulty]}
                textColor="font-bold"
              >
                {challenge.difficulty?.toLowerCase()}
              </Tag>
              {challenge.category?.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </>
          ) : (
            <Skeleton baseColor="#333" highlightColor="#666" width="20rem" />
          )}
        </h2>

        <div className="flex gap-2 pb-8 items-center">
          {challenge ? (
            <>
              {avatarSrc && (
                <img
                  src={avatarSrc}
                  alt={`${creator} avatar`}
                  className="h-8 w-8 rounded-full"
                />
              )}
              <Link
                href={`/users/${creator}`}
                className="text-blue-500 pr-3 hover:underline"
              >
                {creator}
              </Link>
              <p className="flex text-neutral-200 opacity-70 items-center text-sm">
                <i className="fas fa-solid fa-eye mr-2 text-lg" aria-hidden="true" />
                {challenge.views}
                <i className="ml-4 mr-2 text-neutral-300 fas fa-solid fa-heart text-lg" aria-hidden="true" />
                {challenge.upvotes}
              </p>
            </>
          ) : (
            <Skeleton baseColor="#333" highlightColor="#666" width="20rem" />
          )}
        </div>

        {challenge ? (
          <MarkdownViewer content={challenge.content} />
        ) : (
          <Skeleton baseColor="#333" highlightColor="#666" count={8} />
        )}
      </div>
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
