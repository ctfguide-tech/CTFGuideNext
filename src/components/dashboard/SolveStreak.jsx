import Link from 'next/link';
import { ArrowRight, CircleCheck, Crosshair, RefreshCw, Trophy } from 'lucide-react';
import { StreakFlame } from './StreakFlame';
import styles from './SolveStreak.module.css';

function nextMilestone(current) {
  const goals = [3, 7, 14, 30, 50, 100, 180, 365];
  return goals.find((day) => day > current) ?? (Math.floor(current / 100) + 1) * 100;
}

function StreakStat({ streak, retry }) {
  if (streak === undefined) {
    return (
      <div className="space-y-4 motion-safe:animate-pulse" role="status">
        <span className="sr-only">Loading solve streak</span>
        <div className="h-12 w-2/3 rounded-lg bg-white/10" />
        <div className="h-2 rounded-full bg-white/10" />
      </div>
    );
  }
  if (!streak) {
    return (
      <div role="status">
        <p>Couldn’t load your streak.</p>
        <button type="button" className="mt-3 inline-flex items-center gap-2 text-sm text-orange-300 hover:underline" onClick={retry}>
          <RefreshCw size={15} aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }
  const { current, best } = streak;
  const milestone = nextMilestone(current);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className={styles.days}>{current} {current === 1 ? 'day' : 'days'}</h2>
        <span className="inline-flex items-center gap-1.5 text-sm text-orange-100/90">
          <Trophy size={15} aria-hidden="true" className="text-amber-300" />
          Best {best} {best === 1 ? 'day' : 'days'}
        </span>
      </div>
      <div className={styles.milestone}>
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-orange-50/80 sm:text-sm">
          <span>Next milestone</span>
          <span className="font-medium text-orange-200">{milestone} days</span>
        </div>
        <div
          role="progressbar"
          aria-label="Streak milestone"
          aria-valuemin={0}
          aria-valuemax={milestone}
          aria-valuenow={current}
          aria-valuetext={`${current} of ${milestone} days`}
          className="h-2 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300"
            style={{ width: `${(current / milestone) * 100}%` }}
          />
        </div>
      </div>
    </>
  );
}

function DailyGoal({ streak }) {
  const completed = streak?.solvedToday;
  const Icon = completed ? CircleCheck : Crosshair;
  const { current, todayCount } = streak ?? {};
  let message = 'Solve a new challenge each day to build your streak.';
  if (completed) {
    message = `You solved ${todayCount} ${todayCount === 1 ? 'challenge' : 'challenges'} today. Come back after 00:00 UTC for day ${current + 1}.`;
  } else if (streak) {
    message = `Solve a new challenge before 00:00 UTC to ${current ? 'reach day ' + (current + 1) : 'start your streak'}.`;
  }

  return (
    <div className={styles.goal}>
      <h3 className="flex items-center gap-2 text-lg font-[600]">
        <Icon size={21} className={completed ? 'text-emerald-400' : 'text-orange-400'} aria-hidden="true" />
        {completed ? 'Daily goal complete' : 'Today’s goal'}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-300">{message}</p>
      <Link
        href="/practice"
        className="mt-4 inline-flex items-center justify-center gap-3 rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-[600] text-neutral-950 transition-colors hover:bg-orange-300 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-orange-300"
      >
        {completed ? 'Keep practicing' : 'Find a challenge'}
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}

export function SolveStreak({ streak, retry }) {
  return (
    <section aria-label="Daily streak" className={styles.hero}>
      <div className={styles.streak}>
        <div className={styles.art}><StreakFlame /></div>
        <div className={styles.stat}>
          <p className="mb-2 text-xs font-[600] uppercase tracking-[0.18em] text-orange-300">Daily streak</p>
          <StreakStat streak={streak} retry={retry} />
        </div>
      </div>
      <DailyGoal streak={streak} />
    </section>
  );
}
