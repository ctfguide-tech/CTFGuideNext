import Link from 'next/link';
import { Activity, ArrowRight, Crown, Flag, MessageCircle } from 'lucide-react';

function Feed({ activities }) {
  if (activities === undefined) {
    return <p role="status" className="py-5 text-sm text-neutral-400">Loading recent solves…</p>;
  }
  if (!activities?.length) {
    return (
      <p className="py-5 text-sm text-neutral-400">
        {activities === null ? 'Recent solves are unavailable.' : 'No recent solves yet.'}
      </p>
    );
  }

  return (
    <ul className="mt-2 divide-y divide-white/[0.075]">
      {activities.map(({ challengeName, challengeId, userName }, index) => (
        <li key={`${challengeId}-${userName}-${index}`} className="flex items-start gap-3 py-3 text-sm leading-5">
          <span className="mt-1 rounded-full bg-emerald-400/10 p-2 text-emerald-300">
            <Flag size={14} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <Link className="font-medium hover:underline [overflow-wrap:anywhere]" href={`/users/${encodeURIComponent(userName)}`}>
              {userName}
            </Link>
            <span className="text-neutral-400"> solved</span>
            <Link className="block text-blue-300 hover:underline [overflow-wrap:anywhere]" href={`/challenges/${challengeId}`}>
              {challengeName}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DashboardSidebar({ activities, role }) {
  return (
    <aside aria-label="Community" className="flex min-w-0 flex-col gap-5">
      {role === 'USER' && (
        <Link href="/settings/billing" className="group rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-400/[0.12] to-amber-400/[0.025] p-5 transition-colors hover:border-amber-300/50">
          <h2 className="flex items-center gap-2 text-lg font-[600] text-amber-200">
            <Crown size={21} aria-hidden="true" /> CTFGuide Pro
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-300">
            Keep up to three terminals running and switch challenges without losing your work.
          </p>
          <span className="mt-3 inline-flex items-center gap-2 text-sm font-[600] text-amber-300 group-hover:underline">
            Explore Pro <ArrowRight size={16} aria-hidden="true" />
          </span>
        </Link>
      )}
      <section className="rounded-2xl border border-white/10 bg-[#1e1f1e] px-5 pt-5 pb-2">
        <h2 className="flex items-center gap-2 text-lg font-[600]">
          <Activity className="text-emerald-300" size={18} aria-hidden="true" /> Recent solves
        </h2>
        <Feed activities={activities} />
      </section>
      <div className="flex items-center justify-between gap-5 px-1 text-sm text-neutral-300">
        <a className="inline-flex items-center gap-2 hover:text-white" href="https://discord.gg/q3hgRBvgkX" target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} aria-hidden="true" /> Join Discord
        </a>
        <a className="hover:text-white" href="https://x.com/ctfguideapp" target="_blank" rel="noopener noreferrer">Follow on X</a>
      </div>
    </aside>
  );
}
