import Link from 'next/link';
import { getLeaderboardAvatarUrl } from '@/components/extracted/shard-08/leaderboardUtils';

const MOBILE_GRADIENTS = [
  'bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600',
  'bg-gradient-to-br from-gray-600 via-gray-400 via-65% to-gray-600',
  'bg-gradient-to-br from-orange-900 via-orange-400 via-65% to-orange-900',
];

const DESKTOP_PODIUM_CONFIG = [
  {
    dataIndex: 1,
    rank: 2,
    gradient: 'bg-gradient-to-br from-gray-600 via-gray-400 via-65% to-gray-600',
    avatarOffset: '-top-20',
    avatarAspect: '64/64',
    cardPadding: 'px-4 py-5 pt-12 sm:p-6',
    titleSize: 'text-2xl',
    rankSize: 'text-xl',
    pointsWidth: 'w-1/3',
    pointsSize: 'text-lg',
  },
  {
    dataIndex: 0,
    rank: 1,
    gradient: 'bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600',
    avatarOffset: '-top-16',
    avatarAspect: '80/80',
    cardPadding: 'px-4 py-8 pt-16 sm:p-10',
    titleSize: 'text-3xl',
    rankSize: 'text-2xl',
    pointsWidth: 'w-1/2',
    pointsSize: 'text-xl',
  },
  {
    dataIndex: 2,
    rank: 3,
    gradient: 'bg-gradient-to-br from-orange-900 via-orange-400 via-65% to-orange-900',
    avatarOffset: '-top-20',
    avatarAspect: '64/64',
    cardPadding: 'px-4 py-5 pt-12 sm:p-6',
    titleSize: 'text-2xl',
    rankSize: 'text-xl',
    pointsWidth: 'w-1/3',
    pointsSize: 'text-lg',
  },
];

export function MobilePodium({ entries }) {
  return (
    <div className="sm:hidden mt-4 flex flex-col w-full items-center justify-center gap-4 px-2">
      <div className="flex flex-col gap-2 w-full">
        {entries.map((entry, index) => {
          const username = entry?.user?.username || 'user';
          return (
            <Link
              href={`/users/${username}`}
              key={username}
              className={`cursor-pointer flex items-center gap-2 p-2 rounded-lg w-full ${
                MOBILE_GRADIENTS[index] || MOBILE_GRADIENTS[2]
              }`}
            >
              <span className="text-lg font-semibold text-white">{index + 1}.</span>
              <img
                alt={`${username} avatar`}
                className="rounded-full"
                height="40"
                src={getLeaderboardAvatarUrl(entry?.user)}
                style={{
                  aspectRatio: '40/40',
                  objectFit: 'cover',
                }}
                width="40"
              />
              <div className="flex w-full">
                <div className="text-white">{username}</div>
                <div className="ml-auto text-sm text-white bg-neutral-900/50 px-2 py-1 text-center w-fit rounded-lg">
                  {entry.totalPoints} points
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function DesktopPodium({ leaderboardData }) {
  return (
    <div className="mx-auto sm:mt-32 flex max-w-7xl flex-col items-end gap-5 md:flex-row">
      {DESKTOP_PODIUM_CONFIG.map((slot) => {
        const entry = leaderboardData[slot.dataIndex];
        const username = entry?.user?.username || 'user';
        return (
          <Link
            key={`podium-rank-${slot.rank}`}
            href={`/users/${username}`}
            className={`relative block w-full flex-1 cursor-pointer ${slot.gradient} shadow md:w-auto podium`}
          >
            <div className="flag-top" />
            <div className={`absolute ${slot.avatarOffset} left-1/2 -translate-x-1/2 transform md:block`}>
              <img
                alt={`${username} avatar`}
                className="rounded-full"
                height="100"
                src={getLeaderboardAvatarUrl(entry?.user)}
                style={{
                  aspectRatio: slot.avatarAspect,
                  objectFit: 'cover',
                }}
                width="100"
              />
            </div>
            <div className={slot.cardPadding}>
              <dl>
                <dd className={`mt-1 text-center ${slot.titleSize} font-semibold text-gray-100`}>
                  <span className={slot.rankSize}>#{slot.rank}</span> {username}
                </dd>
                <dd
                  className={`mx-auto mt-1 ${slot.pointsWidth} rounded-lg border border-white text-center ${slot.pointsSize} text-white`}
                >
                  {entry?.totalPoints} points
                </dd>
              </dl>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
