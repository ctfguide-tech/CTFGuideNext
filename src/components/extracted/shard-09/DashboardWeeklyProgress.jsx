import Link from 'next/link';
import Tooltip from '@/components/Tooltip';

export function DashboardWeeklyProgress({ timeProgress }) {
  if (!timeProgress) {
    return null;
  }

  return (
    <div className="w-full p-6 bg-neutral-800/50 rounded-lg mb-4">
      <h1 className="text-2xl font-semibold align-middle mb-4">
        Weekly Progress{' '}
        <Tooltip>
          <div className="ml-1 text-xs text-neutral-400 cursor-help hover:text-neutral-300 transition-colors">
            beta
          </div>
          <div className="absolute z-10 bg-neutral-800 text-white text-sm w-[320px] px-4 py-2 rounded-md shadow-lg">
            <div className="flex flex-col gap-1">
              <p>This is an experimental feature.</p>
              <Link href="/report" className="text-blue-400 hover:text-blue-300 text-left">
                Click here to report an issue →
              </Link>
            </div>
          </div>
        </Tooltip>
      </h1>

      <div className="space-y-4">
        <div className="w-full bg-neutral-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${
              timeProgress.onTrack ? 'bg-green-500' : 'bg-yellow-500'
            }`}
            style={{ width: `${timeProgress.progressPercentage}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-neutral-700/50 p-4 rounded-lg">
            <p className="text-neutral-400">Time Spent</p>
            <p className="text-xl font-semibold">
              {Math.round(timeProgress.totalMinutesSpent / 60)}h{' '}
              {timeProgress.totalMinutesSpent % 60}m
            </p>
          </div>

          <div className="bg-neutral-700/50 p-4 rounded-lg">
            <p className="text-neutral-400">Weekly Goal</p>
            <p className="text-xl font-semibold">
              {Math.round(timeProgress.weeklyGoalMinutes / 60)}h
            </p>
          </div>

          <div className="bg-neutral-700/50 p-4 rounded-lg">
            <p className="text-neutral-400">Days Left</p>
            <p className="text-xl font-semibold">{timeProgress.daysLeft} days</p>
          </div>
        </div>

        <div
          className={`p-4 rounded-lg ${
            timeProgress.onTrack ? 'bg-green-900/20 text-green-500' : 'bg-yellow-900/20 text-yellow-500'
          }`}
        >
          <p className="font-medium">
            {timeProgress.onTrack
              ? `You're on track! ${Math.round(timeProgress.progressPercentage)}% of your weekly goal complete.`
              : `You're behind schedule. ${Math.round(timeProgress.progressPercentage)}% complete with ${timeProgress.daysLeft} days left.`}
          </p>
        </div>
      </div>
    </div>
  );
}
