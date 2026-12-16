import Link from 'next/link';
import { ArrowRight, CircleCheck, Trophy } from 'lucide-react';
import { StreakFlame } from './StreakFlame';
import s from './Dashboard.module.css';

function nextMilestone(current) {
  const goals = [3, 7, 14, 30, 50, 100, 180, 365];
  return goals.find((day) => day > current) ?? (Math.floor(current / 100) + 1) * 100;
}

function StreakDetails({ streak }) {
  const { current, best, solvedToday, todayCount, totalSolves } = streak;
  const milestone = nextMilestone(current);
  const goal = current ? `reach day ${current + 1}` : 'start your streak';
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-14 shrink-0"><StreakFlame /></div>
          <div>
            <h2 className="text-xl font-[610] tracking-tight sm:text-2xl">{current} day{current === 1 ? '' : 's'} in a row</h2>
            <p className="text-sm text-[#bac1cd]">Daily streak</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#bac1cd]">
          <span className="inline-flex items-center gap-1.5">
            <Trophy size={16} aria-hidden="true" className="text-amber-300" />
            Best {best} {best === 1 ? 'day' : 'days'}
          </span>
          <span>{totalSolves.toLocaleString()} solved</span>
        </div>
      </div>
      <div className="mb-2 mt-5 flex justify-between gap-2 text-sm text-[#bac1cd]">
        <span>Next milestone</span>
        <span>{current} / {milestone} days</span>
      </div>
      <div
        role="progressbar"
        aria-label="Streak milestone"
        aria-valuemin={0}
        aria-valuemax={milestone}
        aria-valuenow={current}
        aria-valuetext={`${current} of ${milestone} days`}
        className="h-2 w-full overflow-hidden rounded-full bg-[#363b43]"
      >
        <div className="h-full rounded-full bg-blue-500 motion-safe:transition-[width]"
          style={{ width: `${(current / milestone) * 100}%` }} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="min-w-0 flex-[1_1_17rem]">
          {solvedToday ? (
            <>
              <p className="inline-flex items-center gap-1.5 font-medium text-green-400">
                <CircleCheck size={17} aria-hidden="true" /> Daily goal complete
              </p>
              <p className="text-[#bac1cd]">
                You solved {todayCount} {todayCount === 1 ? 'challenge' : 'challenges'} today. Day {current + 1} starts at 00:00 UTC.
              </p>
            </>
          ) : (
            <p className="text-[#bac1cd]">Solve a new challenge before 00:00 UTC to {goal}.</p>
          )}
        </div>
        <Link href="/practice" className="inline-flex w-full items-center justify-center gap-2 rounded-lg sm:w-auto bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          {solvedToday ? 'Keep practicing' : 'Find a challenge'} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

export function SolveStreak({ streak, retry }) {
  return (
    <section aria-label="Daily streak" className={s.panel}>
      {streak === undefined ? (
        <div className="space-y-5 motion-safe:animate-pulse" role="status">
          <span className="sr-only">Loading solve streak</span>
          <div className="h-12 w-1/2 rounded bg-neutral-800" />
          <div className="h-2 rounded-full bg-[#363b43]" />
          <div className="h-9 w-2/3 rounded bg-neutral-800" />
        </div>
      ) : streak ? (
        <StreakDetails streak={streak} />
      ) : (
        <p role="status">
          Couldn’t load your streak.{' '}
          <button type="button" className="text-blue-400 hover:underline" onClick={retry}>
            Try again
          </button>
        </p>
      )}
    </section>
  );
}
