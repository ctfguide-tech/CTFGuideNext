import { formatUtcDateTime } from '@/utils/formatters';

export function ModerationStatsPanel({ stats }) {
  return (
    <div className="mt-4 grid gap-x-5 border border-neutral-700 px-4 py-4">
      <h2 className="text-xl text-white mb-2">Platform Stats</h2>
      {stats ? (
        <div className="text-white">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-neutral-800 p-4 rounded-lg text-center">
              <p className="text-white text-xl font-bold">{stats.userCount}</p>
              <p className="text-gray-400">Total Users</p>
            </div>
            <div className="bg-neutral-800 p-4 rounded-lg text-center">
              <p className="text-white text-xl font-bold">{stats.challengeCount}</p>
              <p className="text-gray-400">Total Challenges</p>
            </div>
            <div className="bg-neutral-800 p-4 rounded-lg text-center">
              <p className="text-white text-xl font-bold">{stats.verifiedChallengeCount}</p>
              <p className="text-gray-400">Verified Challenges</p>
            </div>
          </div>

          <h3 className="mt-4 text-white text-lg">Recent Sign-Ups</h3>
          <div className="mt-2 grid grid-cols-3 gap-4">
            {(stats.recentSignUps || []).map((user) => (
              <a
                key={user.id}
                href={`/users/${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:bg-neutral-700 transition-colors duration-100 bg-neutral-800 cursor-pointer p-4 rounded-lg flex items-center"
              >
                <img
                  src={user.profileImage || `https://robohash.org/${user.username}`}
                  alt={`${user.username}'s profile`}
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <p className="text-white font-bold">{user.username}</p>
                  <p className="text-gray-400 text-sm">{formatUtcDateTime(user.createdAt)}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-red-500">Failed to load stats</p>
      )}
    </div>
  );
}
