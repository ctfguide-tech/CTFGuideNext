import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import request from '@/utils/request';

const RANK_GRADIENTS = [
  'from-yellow-700 to-yellow-800',
  'from-gray-700 to-gray-800',
  'from-orange-800 to-orange-900',
];

export function LeaderboardPage() {
  const router = useRouter();
  const [urlChallengeId] = (router ?? {})?.query?.id ?? [undefined];
  const [leaderboard, setLeaderboardData] = useState([]);

  useEffect(() => {
    if (!urlChallengeId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchLeaderboard() {
      try {
        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}/leaderboard`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled && Array.isArray(data)) {
          setLeaderboardData(data);
        }
      } catch (err) {
        if (!cancelled && err?.name !== 'AbortError') {
          console.log(err);
        }
      }
    }

    fetchLeaderboard();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [urlChallengeId]);

  return (
    <>
      <div className="flex">
        <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
          <h2 className="text-2xl font-semibold pt-2">Leaderboards</h2>
        </div>
      </div>

      {leaderboard.length > 0 ? (
        <div className="px-1 overflow-y-auto max-h-[calc(100vh-40px)] relative">
          {leaderboard.slice(0, 10).map((entry, index) => {
            const color = RANK_GRADIENTS[index] || 'bg-neutral-700';
            const rowKey = entry.id || entry.user?.id || entry.user?.username;
            return (
              <div className="px-3" key={rowKey}>
                <div
                  className={`flex justify-between items-center py-2 px-2 bg-gradient-to-r ${color} rounded-lg my-2`}
                >
                  <div className="flex items-center justify-between align-middle">
                    <img
                      src={
                        entry.user.profileImage ||
                        `https://robohash.org/${entry.user.username}.png?set=set1&size=150x150`
                      }
                      className="w-8 h-8 mr-2 rounded-full"
                      alt={`${entry.user.username} avatar`}
                    />
                    <span className="text-2xl font-bold">{index + 1}.</span>
                    <span className="ml-2 text-xl font-semibold text-white">
                      <Link href={`/users/${entry.user.username}`}>{entry.user.username}</Link>
                    </span>
                  </div>
                  <div className="text-xl font-semibold">{entry.points} points</div>
                </div>
              </div>
            );
          })}
          <div className="sticky bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-neutral-800 to-transparent pointer-events-none" />
        </div>
      ) : (
        <div className="px-3">
          <div className="flex justify-center items-center py-2 px-2 bg-neutral-900 rounded-lg my-2">
            <div className="text-sm text-white">
              <p className="text-center">
                <img
                  className="w-1/6 mx-auto"
                  src="../../lbmissing.svg"
                  alt="Empty challenge leaderboard"
                />
              </p>

              <p className="text-lg mb-4">
                Nobody has solved this challenge yet - be the first!
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
