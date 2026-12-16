import { formatUtcDateTime } from '@/utils/formatters';
import { SkillRadarChart } from '@/components/extracted/shard-06/SkillRadarChart';

function MultiColorCircularProgressBar({ segments }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Difficulty breakdown chart">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#444" strokeWidth="10" />
      {segments.map((segment) => {
        const segmentLength = (segment.value / 100) * circumference;
        const strokeDasharray = `${segmentLength} ${circumference - segmentLength}`;
        const strokeDashoffset = offset;
        offset -= segmentLength;

        return (
          <circle
            key={segment.name}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth="10"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 60 60)"
          />
        );
      })}
    </svg>
  );
}

export function DifficultyBreakdownCard({
  completionData,
  solvedChallenges,
  username,
}) {
  const totalChallenges = completionData.reduce((acc, item) => acc + item.amount, 0);
  const segments = completionData.map((item) => ({
    name: item.name,
    value: totalChallenges > 0 ? (item.amount / totalChallenges) * 100 : 0,
    color: item.color,
  }));

  return (
    <div className="bg-neutral-800 text-white">
      <h2 className="text-xl font-bold text-white">DIFFICULTY BREAKDOWN</h2>
      {solvedChallenges > 0 ? (
        <div className="mt-4 flex items-center justify-center">
          <div className="w-1/2">
            <MultiColorCircularProgressBar segments={segments} />
            <p className="mt-2 text-center text-white">{solvedChallenges} Solved</p>
          </div>
          <div className="ml-4 w-1/2">
            {completionData.map((item) => (
              <div key={item.name} className="mb-2 flex justify-between">
                <span
                  className={item.textColor}
                  title={`${item.name}: ${item.amount} challenges`}
                >
                  {item.name}
                </span>
                <span className="text-white">{item.amount}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-neutral-400">
          Hmm, {username} hasn&apos;t solved any challenges yet.
        </p>
      )}
    </div>
  );
}

export function ProfileSidebar({
  user,
  categoryChallenges,
  completionData,
  solvedChallenges,
}) {
  return (
    <div className="w-full border-t-4 border-blue-600 bg-neutral-800">
      <div className="col-span-2 bg-neutral-800 px-4 pt-4">
        <div className="bg-neutral-800">
          <h2 className="text-xl font-bold text-white">SKILL CHART</h2>
          <SkillRadarChart
            categoryChallenges={categoryChallenges}
            username={user?.username}
          />
        </div>
        <hr className="mt-4 border-neutral-700 px-4" />
      </div>

      <div className="col-span-2 bg-neutral-800 px-4 pt-4">
        <DifficultyBreakdownCard
          completionData={completionData}
          solvedChallenges={solvedChallenges}
          username={user?.username}
        />
        <hr className="mt-4 border-neutral-700 px-4" />
      </div>

      <div className="h-full gap-y-4 bg-neutral-800 px-4 py-4">
        <h2 className="text-xl font-bold text-white">NERD STATS</h2>
        {user && (
          <div className="text-xs text-neutral-400">
            <p>Creation Date : {formatUtcDateTime(user.createdAt)}</p>
            <p>Total Challenges: {user.totalChallenges || '0'}</p>
            <p>Total Writeups: {user.totalWriteups || '0'}</p>
            <p>Total Badges: {user.totalBadges || '0'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
