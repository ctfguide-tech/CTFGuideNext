import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import request from '@/utils/request';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const DIFFICULTY_BG = {
  BEGINNER: 'bg-blue-500',
  EASY: 'bg-green-500',
  MEDIUM: 'bg-orange-500',
  HARD: 'bg-red-500',
  INSANE: 'bg-purple-500',
};

const SolvedChallenges = ({ user }) => {
  const [solvedChallenges, setSolvedChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const username = user?.username;
    if (!username) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchSolvedChallenges = async () => {
      try {
        const response = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/solvedChallenges`,
          'GET',
          null
        );
        if (cancelled) return;
        setSolvedChallenges(Array.isArray(response) ? response : []);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Failed to fetch solved challenges');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchSolvedChallenges();

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="text-neutral-400">
        <Skeleton width="100%" baseColor="#363535" highlightColor="#615f5f" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400">API Error: {error}</div>;
  }

  return (
    <div className="mt-4 rounded-sm text-center text-white">
      {solvedChallenges && solvedChallenges.length > 0 ? (
        <div>
          {solvedChallenges.map((entry) => (
            <Link
              href={`/challenges/${entry.challenge.id}`}
              className="mt-2 hover:bg-neutral-700/40 cursor-pointer list-none text-center text-white flex bg-neutral-700/50 px-4 py-4"
              key={entry.challenge.id}
            >
              <div>{entry.challenge.title}</div>
              <div className="ml-auto">
                <span
                  className={`text-sm ${
                    DIFFICULTY_BG[entry.challenge.difficulty] || 'bg-neutral-600'
                  } px-2 py-1 rounded-sm ml-4 lowercase`}
                >
                  {entry.challenge.difficulty}
                </span>
                &nbsp;&nbsp;
                <span className="text-sm bg-neutral-700 px-2 py-1 rounded-sm mr-4">
                  {entry.challenge.category}
                </span>
                <span className="text-sm text-white">
                  {entry.challenge.upvotes}{' '}
                  <i className="fas fa-arrow-up text-green-500" aria-hidden="true" />
                </span>
                <span className="ml-2 text-sm text-white">
                  {entry.challenge.downvotes}{' '}
                  <i className="fas fa-arrow-down text-red-500" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="align-center duration-4000 col-span-5 mx-auto min-h-[190px] w-full min-w-[200px] rounded-sm border-2 border-neutral-700 bg-neutral-800 px-4 py-4 text-center transition-colors ease-in-out hover:bg-neutral-700/40">
          <img
            src="/CuteKana.png"
            width="100"
            className="mx-auto mt-2 px-1"
            alt="Kana mascot"
          />
          <h1 className="mx-auto mt-2 text-center text-xl text-white">
            No Challenges Solved Yet...
          </h1>
        </div>
      )}
    </div>
  );
};

export default SolvedChallenges;