import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Crown, MessageCircle } from 'lucide-react';
import s from '@/components/dashboard/Dashboard.module.css';

function Feed({ activities }) {
  if (activities === undefined) return <p role="status">Loading recent solves…</p>;
  if (!activities?.length) {
    return <p>{activities === null ? 'Recent solves are unavailable.' : 'No recent solves yet.'}</p>;
  }
  return (
    <ul>
      {activities.map(({ challengeName, challengeId, userName }, index) => (
        <li key={`${challengeId}-${userName}-${index}`}>
          <Link href={`/users/${encodeURIComponent(userName)}`}>{userName}</Link>{' '}
          solved <Link href={`/challenges/${challengeId}`}>{challengeName}</Link>
        </li>
      ))}
    </ul>
  );
}

export function DashboardSidebar({ activities, role }) {
  return (
    <aside aria-label="Community" className={s.sidebar}>
      <section className={s.panel}>
        <h2>Global Feed</h2>
        <div className={s.feed}><Feed activities={activities} /></div>
      </section>
      {role === 'USER' && (
        <Link href="/settings/billing" className={`group ${s.panel} ${s.offer}`}>
          <h2 className="flex items-center gap-2 text-amber-200">
            <Crown size={19} aria-hidden /> CTFGuide Pro
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#bac1cd]">
            Switch between challenges with up to three terminals running at once.
          </p>
          <span className="mt-3 inline-flex items-center gap-2 font-medium text-amber-300 group-hover:underline">
            Explore Pro <ArrowRight size={16} aria-hidden />
          </span>
        </Link>
      )}
      <section className={s.panel}>
        <h2>Connect with CTFGuide</h2>
        <a className={s.external} href="https://discord.gg/q3hgRBvgkX" target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} className="text-indigo-300" aria-hidden />
          Join our Discord <ArrowUpRight size={16} aria-hidden />
        </a>
        <a className={s.external} href="https://x.com/intent/user?screen_name=ctfguideapp" target="_blank" rel="noopener noreferrer">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M3 3h5l13 18h-5zM20 3l-6.8 7.5M4 21l6.8-7.5" />
          </svg>
          Follow @ctfguideapp <ArrowUpRight size={16} aria-hidden />
        </a>
      </section>
    </aside>
  );
}
