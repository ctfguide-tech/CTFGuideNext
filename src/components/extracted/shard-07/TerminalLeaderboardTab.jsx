import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import request from '@/utils/request';

function getRankColor(rank) {
  if (rank === 0) return 'from-yellow-700 to-yellow-800';
  if (rank === 1) return 'from-gray-700 to-gray-800';
  if (rank === 2) return 'from-orange-800 to-orange-900';
  return 'bg-neutral-700';
}

export function LeaderboardPage() {
  const router = useRouter();
  const [urlChallengeId] = router?.query?.id ?? [undefined];
  const [leaderboard, setLeaderboardData] = useState([]);

  useEffect(() => {
    if (!urlChallengeId) return undefined;
    let cancelled = false;

    async function fetchLeaderboard() {
      try {
        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/challenges/${urlChallengeId}/leaderboard`,
          'GET',
          null
        );
        if (cancelled) return;
        if (Array.isArray(data)) {
          setLeaderboardData(data);
        }
      } catch (err) {
        console.log(err);
      }
    }

    fetchLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [urlChallengeId]);

  return (
    <>
      <div className="flex">
        <div className="grow bg-neutral-800 text-gray-50 p-3 overflow-y-auto">
          <h2 className="text-2xl font-semibold pt-2">Leaderboards</h2>
        </div>
      </div>

      {leaderboard.slice(0, 10).map((entry, index) => {
        const username = entry?.user?.username || 'unknown';
        const avatarSrc =
          entry?.user?.profileImage ||
          `https://robohash.org/${username}.png?set=set1&size=150x150`;
        const entryKey = entry?.id ?? username;

        return (
          <div key={entryKey} className="px-3">
            <div
              className={`flex justify-between items-center py-2 px-2 bg-gradient-to-r ${getRankColor(
                index
              )} rounded-lg my-2`}
            >
              <div className="flex items-center">
                <img
                  src={avatarSrc}
                  className="w-8 h-8 mr-2 rounded-full"
                  alt={`${username} avatar`}
                />
                <span className="text-2xl font-bold">{index + 1}.</span>
                <span className="ml-2 text-xl font-semibold text-white">
                  <Link href={`/users/${username}`}>{username}</Link>
                </span>
              </div>
              <div className="text-xl font-semibold">{entry.points} points</div>
            </div>
          </div>
        );
      })}
      <div className="shrink-0 bg-neutral-800 h-10 w-full" />
    </>
  );
}
